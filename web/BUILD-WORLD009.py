from pathlib import Path
import json
p=Path(__file__).parent
s=(p/'index.no008.html').read_text()
def rep(a,b):
 global s
 assert a in s,a[:100]
 s=s.replace(a,b)
# Generalize marine checks, retaining historical IDs and state schema.
for a,b in [("S.zone==='sea'","isSea(S.zone)"),("S.zone!=='sea'","!isSea(S.zone)"),("zone==='sea'","isSea(zone)"),("zone!=='sea'","!isSea(zone)")]:
 # avoid e.zone / r.zone accidentally matched by bare zone pattern
 import re
 s=re.sub(r'(?<![\w.])'+re.escape(a),b,s)
rep('SCIENCE ADVENTURE · OKINAWA','SCIENCE ADVENTURE · WORLD')
rep('v0.8.0','v0.9.0')
rep('/* All dimensions and rates', '''const overseas=new Set(['australia','amazon','reef']);
const isSea=z=>z==='sea'||z==='reef';
const isLand=z=>['forest','mainland','town','beach','australia','amazon'].includes(z);
const bootZone=z=>['forest','mainland','australia','amazon'].includes(z);
Object.assign(zones,{
 australia:{name:'オーストラリア東部・草原（架空）',icon:'🇦🇺',ground:'#ad8153',alt:'#b48c59',edge:'#805d40',sky:'#bbd6e0',supply:[5,8]},
 amazon:{name:'アマゾン・熱帯雨林（架空）',icon:'🌿',ground:'#3e7051',alt:'#477b53',edge:'#315840',sky:'#91b9a4',supply:[5,8]},
 reef:{name:'グレートバリアリーフ（架空）',icon:'🪸',ground:'#397f9c',alt:'#468fa6',edge:'#245a72',sky:'#a6e1e7',supply:[4,8]}
});
/* All dimensions and rates''')
rep('const layouts={forest:[],mainland:[],town:[],beach:[]};','const layouts={forest:[],mainland:[],town:[],beach:[],australia:[],amazon:[]};')
rep(' const props=zone=>layouts[zone]||[];', ''' for(const zone of ['australia','amazon']){
  add(zone,'lab',2,9.7,1.5,1.3,1.25);add(zone,'clinic',9.8,2,1.55,1.25,1.25);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){let x=1.05+i*1.9+.14*Math.sin(j*4+i),z=1.15+j*1.85+.12*Math.cos(i*3+j);if(zone==='australia'&&(i+j)%2!==0)continue;add(zone,zone==='amazon'?(i+j)%3===0?'palm':'canopy':'eucalyptus',x,z,.34,.34,zone==='amazon'?2.2+(i+j)%4*.23:1.65+(i+j)%3*.25);}
  for(const [x,z] of [[1.1,6.5],[10.7,6.2],[7.6,1.1]])add(zone,'rock',x,z,.62,.55,.35);
 }
 const props=zone=>layouts[zone]||[];''')
rep("['forest','mainland'].includes(zone)&&Math.abs(x-z)<.8", "bootZone(zone)&&Math.abs(x-z)<.8")
# Explicitly fictional lessons and conservative first-response training.
rows=[
('au_brown','australia','イースタンブラウンスネーク','Eastern brown snake','Pseudonaja textilis','🐍','elapid','auBrown','オーストラリア東部の草地などに生息する毒ヘビ。近づかず距離を保つ。','草地の小道で同行者がヘビにかまれた。','走らせず、現地の救急医療につなぐ選択を考えよう。','snake'),
('au_redback','australia','セアカゴケグモ','Redback spider','Latrodectus hasselti','🕷','spider','auRed','人家周辺などにも見られるクモ。物陰に不用意に手を入れない。','補給施設の物陰で同行者がクモにかまれ、痛みを訴えた。','原因を探しに戻るより、専門家への相談を優先しよう。','other'),
('au_tiger','australia','タイガースネーク','Tiger snake','Notechis scutatus','🐍','elapid','auTiger','オーストラリアの湿地や草地などに生息する毒ヘビ。倒木の周辺にも注意。','湿った草地の散策中に同行者がヘビにかまれた。','移動を最小限にして救急機関の指示を受けよう。','snake'),
('am_bushmaster','amazon','ブッシュマスター','South American bushmaster','Lachesis muta','🐍','viper','amBush','アマゾン流域の熱帯林に生息する毒ヘビ。林床では距離を保つ。','林床で同行者がヘビにかまれた。研究拠点に通信できる。','原因の捕獲ではなく、安静と医療への搬送を優先しよう。','snake'),
('am_frog','amazon','ヤドクガエルの一種','Poison dart frog','Ranitomeya uakarii','🐸','frog','amFrog','アマゾン流域に生息するヤドクガエルの一種。野生の両生類には触れず観察する。','同行者が野生のカエルに触れた後、体調の異変を訴えた。','触れる行動を中止し、症状と接触状況を専門家に伝えよう。','other'),
('am_ant','amazon','サシハリアリ','Bullet ant','Paraponera clavata','🐜','ant','amAnt','中南米の熱帯林に生息するアリ。巣や個体には近づかない。','樹木の根元で同行者がアリに刺され、痛みを訴えた。','二次事故を防ぎ、体調の変化を救助担当者に伝えよう。','other'),
('reef_stone','reef','オニダルマオコゼ類（豪州編）','Stonefish (Australia)','Synanceia spp.','🐟','stonefish','reefCare','豪州の沿岸にも生息する毒棘を持つ魚。海底を不用意に踏まない。','岩礁で同行者が足を負傷し、強い痛みを訴えた。','水中で原因を探さず安全な救助と医療につなごう。','marine'),
('reef_cone','reef','イモガイ類（豪州編）','Cone shells (Australia)','Conus spp.','🐚','cone','reefCone','熱帯海域の巻貝。美しい貝殻でも生きた個体を手に取らない。','同行者が貝を拾った後、刺傷を訴えた。','貝を再び触らず、迅速に救急医療へつなごう。','marine'),
('reef_jelly','reef','ハコクラゲ類（豪州編）','Box jellyfish (Australia)','Cubozoa','🪼','box-jelly','reefJelly','豪州の熱帯沿岸に危険なクラゲがいる。現地の遊泳警告に従う。','遊泳中の同行者がクラゲとの接触で体調を崩した。','自分の安全も確保し、監視員と救急機関に連絡しよう。','marine'),
]
src={'auBrown':['Australian Museum: Eastern Brown Snake','https://australian.museum/learn/animals/reptiles/eastern-brown-snake/'],'auRed':['Australian Museum: Redback Spider','https://australian.museum/learn/animals/spiders/redback-spider/'],'auTiger':['Australian Museum: Tiger Snake','https://australian.museum/learn/animals/reptiles/tiger-snake/'],'amBush':['Instituto Nacional de Salud: Lachesis muta','https://serpientes.ins.gov.co/en/Paginas/files/Lachesis-muta.aspx'],'amFrog':['Los Angeles Zoo: Poison Frogs','https://lazoo.org/explore-your-zoo/our-animals/amphibians/poison-frogs/'],'amAnt':['AntWeb: Paraponera clavata','https://www.antweb.org/description.do?genus=paraponera&rank=species&subregionName=South+America&species=clavata'],'reefCare':['Healthdirect: Sea creature bites and stings','https://www.healthdirect.gov.au/accidents-and-injuries/bites-and-stings/sea-creature-stings'],'reefCone':['Australian Museum: Cone shells','https://australian.museum/learn/animals/molluscs/cone-shells-conus/'],'reefJelly':['Healthdirect: Jellyfish stings','https://www.healthdirect.gov.au/accidents-and-injuries/bites-and-stings/jellyfish-stings']}
js='''/* No.009: regional training drafts, not medical protocols or distribution maps. */\nObject.assign(sources,'''+json.dumps(src,ensure_ascii=False)+');\nconst worldLessons='+json.dumps(rows,ensure_ascii=False)+';\n'+'''for(const [i,[id,zone,name,en,scientific,icon,model,src,info,scene,hint,kind]] of worldLessons.entries()){
 let best=null,score=-1;
 for(let x=.8;x<=11.2;x+=.4)for(let z=1.4;z<=11.2;z+=.4){if(Land.hit(zone,x,z)||isSea(zone)&&Ocean.hit(x,z,0))continue;let d=Math.min(Math.hypot(x-5,z-5),Math.hypot(x-5.85,z-6.55),Math.hypot(x-zones[zone].supply[0],z-zones[zone].supply[1]),...entries.filter(e=>e.zone===zone).map(e=>Math.hypot(x-e.x,z-e.z)));if(d>score){score=d;best=[x,z]}}
 if(!best||score<1)throw Error('No009 position '+id);
 const good=kind==='snake'?'安全を確保し、動きを抑えて現地の救急医療に連絡する':kind==='marine'?'安全な救助を要請し、現地の救急機関の指示を受ける':'接触を中止し、安全を確保して医療・救急機関に相談する';
 const choices=kind==='snake'?['負傷者に走って移動してもらう','ヘビを捕まえるため追いかける']:kind==='marine'?['生物を探すため潜り直す','負傷者を残して遊泳を続ける']:['原因の生物を素手で探す','症状を放置して探索を続ける'];
 const correct=i%3;choices.splice(correct,0,good);
 entries.push({id,zone,name,icon,scientific,x:best[0],z:best[1],info:info+' 学名・分類：'+scientific,scene,choices,correct,why:'二次事故を防ぎ、現地の専門家に引き継ぐ。個別の応急処置は地域の医療指示に従う。',src});
 lesson8Models[id]=model;lesson8Hints[id]=hint;lesson8Behavior[id]=['elapid','viper','ant'].includes(model)?'regional-roam':'fixed';
}
'''
rep('const initial=()=>',js+'\nconst initial=()=>')
rep('let storageOK=true;',"if(!zones[S.zone]||(!S.pro&&overseas.has(S.zone))){S.zone='forest';S.x=5;S.z=5;}let storageOK=true;")
rep('for(const r of newLessons) EN[r.name]=r.en;',"for(const r of newLessons) EN[r.name]=r.en;for(const r of worldLessons)EN[r[2]]=r[3];Object.assign(EN,{'オーストラリア東部・草原（架空）':'Eastern Australia (fictional)','アマゾン・熱帯雨林（架空）':'Amazon rainforest (fictional)','グレートバリアリーフ（架空）':'Great Barrier Reef (fictional)','世界地図 · 地域選択':'World regions','移動する':'Travel','探索中':'Exploring','PRO限定・設定で体験可能':'PRO preview required in settings'});")
rep('English: first 30 lessons translated; new 30 use Japanese draft details','English: first 30 lessons translated; other lessons use Japanese draft details')
rep("if(lesson8Behavior[e.id]){const [x,z]=anchors.get(e.id);", "if(lesson8Behavior[e.id]){const [x,z]=anchors.get(e.id);if(lesson8Behavior[e.id]==='regional-roam'&&Math.hypot(x-S.x,z-S.z)>2.3){const a=t*.00038+x;const nx=x+Math.sin(a)*.20,nz=z+Math.cos(a)*.20;if(!Land.hit(e.zone,nx,nz)){e.x=nx;e.z=nz}}")
rep("['forest','mainland'].includes(S.zone)","bootZone(S.zone)")
rep("['forest','mainland','town','beach'].includes(zone)","isLand(zone)")
# Require PRO for overseas entry, including save restore, and preserve prior collections on downgrade.
a=s.index('function travel(){'); b=s.index('\nfunction bag()',a)
s=s[:a]+'''function travel(){const descriptions={forest:'亜熱帯の森林を探索。',mainland:'日本の山里を探索。',town:'生活の中の危険を学ぶ。',beach:'海岸の危険を学ぶ。',sea:'海中を移動して危険生物を観察。',australia:'草原・湿地をイメージした架空フィールド。研究所と救助拠点あり。',amazon:'熱帯雨林・河川をイメージした架空フィールド。研究所と救助拠点あり。',reef:'豪州のサンゴ礁をイメージした架空の海。遊泳・潜水に対応。'};open('世界地図 · 地域選択',Object.entries(zones).filter(([id])=>id!=='museum').map(([id,z])=>{let locked=overseas.has(id)&&!S.pro;return tile(z.icon+' '+z.name+(overseas.has(id)?' · PRO':''),`<p>${descriptions[id]}</p><p>${entries.filter(e=>e.zone===id).length} 教材</p><button data-zone="${id}" ${id===S.zone||locked?'disabled':''}>${locked?'PRO限定・設定で体験可能':id===S.zone?'探索中':'移動する'}</button>`)}).join('')+tile('海外探索の安全知識（無料）','<p>野生生物には触れず、現地の警告に従ってください。中毒・負傷時は安全を確保して現地の救急機関に相談してください。</p><p>PROは開発用体験であり、課金・通信機能は未実装です。</p>'));document.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{let id=b.dataset.zone;if(!zones[id]||overseas.has(id)&&!S.pro)return;S.zone=id;window.resetDepth?.();S.x=5;S.z=5;contactSeen.clear();save();close();say('新しい探索エリアに到着！')})}'''+s[b:]
rep('S.pro=p;S.difficulty=d;',"S.pro=p;S.difficulty=d;if(!p&&overseas.has(S.zone)){S.zone='forest';S.x=5;S.z=5;window.resetDepth?.();contactSeen.clear();}")
# distinct shapes for new fauna; not scientifically exact.
rep(" if(type==='coral'||type==='algae')",''' if(type==='spider'||type==='ant'){let spider=type==='spider',col=spider?'#25292d':'#5e4231';E(0,.17,0,.23,.23,.29,col);E(0,.13,.21,.16,.15,.18,col);if(spider)E(0,.28,-.025,.055,.02,.12,'#c24b43');else E(0,.13,.40,.16,.14,.15,col);for(let k of [-1,1])for(let i=0;i<(spider?4:3);i++){let zz=-.12+i*.11;L([k*.06,.15,zz],[k*.22,.23,zz+.04],.022,col);L([k*.22,.23,zz+.04],[k*.34,.02,zz+.10+wave*.025],.018,col)}if(!spider)for(let k of [-1,1])L([k*.04,.20,.43],[k*.16,.25,.57],.018,col);return}
 if(type==='frog'){E(0,.21,0,.38,.28,.43,'#a65038');E(0,.29,.18,.32,.21,.24,'#bd7a44');for(let k of [-1,1]){E(k*.12,.37,.22,.07,.08,.07,dark);L([k*.12,.15,-.12],[k*.27,.09,-.17],.07,'#354d45');L([k*.27,.09,-.17],[k*.20,.04,.07],.043,'#354d45');L([k*.12,.15,.15],[k*.23,.04,.27],.035,'#354d45')}return}
 if(type==='elapid'){let col=e.id==='au_tiger'?'#817553':'#b18a59';for(let i=0;i<15;i++){let a=-.6+i*.085,b=Math.sin(i*.48+wave)*.15;E(a,.095,b,.15,.12,.13,e.id==='au_tiger'&&i%3===0?'#514e42':col)}E(.68,.11,Math.sin(14*.48+wave)*.15,.18,.13,.14,col);return}
 if(type==='coral'||type==='algae')''')
rep(" if(zone==='beach')mesh", " if(zone==='amazon')mesh(A006['ground-riveropen'],6,.025,.46,12,1,.85,'#527c70');\n if(zone==='beach')mesh")
rep("else if(kind==='pine'){for(let j=0;j<3;j++)", "else if(kind==='eucalyptus'){ball(x,h+.1,z,1.05,.72,1.02,'#779060');ball(x+.22,h+.42,z,.78,.62,.75,'#96a378')}else if(kind==='canopy'){ball(x,h+.15,z,1.85,1.0,1.7,'#35664b');ball(x-.35,h+.42,z,1.35,.76,1.25,'#4e8552');limb([x+.45,h,z],[x+.5,.25,z+.18],.035,'#557650')}else if(kind==='pine'){for(let j=0;j<3;j++)")
rep("sea?((i+j)%2===0?'#b8ab82':'#aa9f79')", "sea?(zone==='reef'?((i+j)%2===0?'#d3c5a0':'#b9b391'):((i+j)%2===0?'#b8ab82':'#aa9f79'))")
rep("let c=['#d48a89','#dcab65','#8db6b0'][i%3]", "let c=(zone==='reef'?['#c48eb8','#e9a774','#82b8ad']:['#d48a89','#dcab65','#8db6b0'])[i%3]")
rep("function update(){const hud=","function update(){$('dive').hidden=$('surface').hidden=!isSea(S.zone);const hud=")
# do not imply real location or full local translation; model previews existing rendering.
(p/'index.html').write_text(s)
(p/'world009-data.json').write_text(json.dumps({'sources':src,'lessons':rows,'medicalReference':'https://www.who.int/teams/control-of-neglected-tropical-diseases/snakebite-envenoming/treatment','review':'draft; not clinician reviewed'},ensure_ascii=False,indent=2))
