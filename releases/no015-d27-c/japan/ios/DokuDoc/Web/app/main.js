/* No.015-D26 */


'use strict';
const $=id=>document.getElementById(id), W=$('world'), ctx=W.getContext('2d'), M=$('mini'), mc=M.getContext('2d');
const sources={snake:['WHO: Snakebite envenoming','https://www.who.int/teams/control-of-neglected-tropical-diseases/snakebite-envenoming/treatment'],sea:['沖縄県：気をつけよう！！海のキケン生物','https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005068/1005069.html'],mush:['消費者庁：毒キノコによる食中毒に注意','https://www.caa.go.jp/policies/policy/consumer_safety/caution/caution_039'],home:['日本中毒情報センター：中毒事故が起こったら','https://www.j-poison-ic.jp/general-public/response-to-a-poisoning-accident/at-home/']};
const entries=[
{id:'habu',zone:'forest',name:'ハブ',icon:'🐍',x:3,z:3,info:'沖縄の一部の島に生息する毒ヘビ。むやみに近寄らず、安全な距離を保つ。',scene:'同行者がヘビにかまれました。安全な場所で救助を待てる状態です。',choices:['探索を続ける','動きを抑え、速やかに救助・医療につなぐ','症状が出るまで待つ'],correct:1,why:'毒ヘビの咬傷は緊急の医療対応が必要です。動きを抑え、速やかに医療機関へつなぎます。',src:'snake'},
{id:'fungi',zone:'forest',name:'毒キノコが疑われる誤食',icon:'🍄',x:8,z:6,info:'外見だけで食用かどうかを判断しない。知らないキノコは食べない。地域固有種の教材は今後追加。',scene:'同行者が採った野生キノコを食べ、体調が悪くなりました。',choices:['直ちに医療機関へ相談・受診する','次の観察場所へ向かう','休憩して様子だけを見る'],correct:0,why:'野生キノコを食べた後に体調異常があれば、直ちに医療機関を受診します。',src:'mush'},
{id:'jelly',zone:'sea',name:'ハブクラゲ',icon:'🪼',x:3,z:4,info:'沖縄の海に生息する危険なクラゲ。遊泳時は遊泳区域や現地の注意情報を確認する。',scene:'遊泳中のNPCがクラゲに刺され、助けを求めています。',choices:['海の中で探索を再開する','生物を捕まえて調べる','安全を確保し、監視員・救助隊に知らせる'],correct:2,why:'救助者も危険にさらされないことが重要です。安全に救助を要請し、現地の指示と医療につなぎます。種類によって応急処置は異なります。',src:'sea'},
{id:'star',zone:'sea',name:'オニヒトデ',icon:'⭐',x:9,z:7,info:'サンゴ礁に生息する棘のあるヒトデ。直接触らず観察する。',scene:'同行者が海中で棘に接触し、強い痛みを訴えています。',choices:['安全に海から上がり、救助・医療につなぐ','痛みを無視して泳ぐ','生物を持ち帰る'],correct:0,why:'海の危険生物による負傷では、安全に海から上がり、状況に応じた応急対応と医療が必要です。',src:'sea'},
{id:'octo',zone:'sea',name:'ヒョウモンダコの仲間',icon:'🐙',x:7,z:2,info:'咬傷が危険なタコの仲間。潮だまりや岩礁では手を入れずに観察する。',scene:'海辺でタコにかまれた人がいます。',choices:['症状がないので放置する','安全を確保し、速やかに救急要請する','タコを追いかける'],correct:1,why:'危険な海洋生物による咬傷は軽く見ず、速やかに救急医療につなぎます。',src:'sea'},
{id:'cleaner',zone:'town',name:'家庭内の有害物質誤飲',icon:'🧴',x:7,z:5,info:'家庭用品は元の容器で保管し、子どもの手が届かないよう管理する。',scene:'住民が家庭用品を誤って口にしました。何を飲んだかはまだ不明です。',choices:['何も確認せず探索へ戻る','一人で様子を見る','製品情報を確認し、中毒相談・救急機関の指示を受ける'],correct:2,why:'物質によって対応が異なります。製品情報を確認し、中毒相談窓口や救急機関の指示を受けます。重い症状は直ちに救急要請。',src:'home'}];
sources.okSnake=['沖縄県：ハブの分布','https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005049/1005057.html'];
sources.food=['沖縄県：食中毒に関する情報','https://www.pref.okinawa.jp/kurashikankyo/shoku/1004101/1018584/1041362.html'];
const additions=[
['hime','forest','ヒメハブ','🐍',1.4,7.7,'沖縄県内の一部に分布する毒ヘビ。安全な距離を保つ。','snake'],
['taiwan','forest','タイワンハブ','🐍',9.6,3.1,'沖縄本島北部に定着した外来種。近づかない。','snake'],
['stone','sea','オニダルマオコゼ','🐟',1.5,2.0,'岩などに似た魚。海底の生物に触れない。','sea'],
['lion','sea','ミノカサゴの仲間','🐟',5.0,1.4,'棘を持つ魚。距離を保って観察する。','sea'],
['catfish','sea','ゴンズイ','🐟',10.4,2.2,'棘による負傷に注意。触らない。','sea'],
['urchin','sea','ガンガゼ','🟣',1.6,10.0,'長い棘を持つウニ。足元に注意する。','sea'],
['cone','sea','イモガイの仲間','🐚',7.3,10.1,'生きた貝に触れたり持ち帰ったりしない。','sea'],
['seasnake','sea','ウミヘビの仲間','🐍',10.5,10.5,'海にすむヘビ。近づいたり捕まえたりしない。','sea'],
['anemone','sea','ウンバチイソギンチャク','🪸',4.4,10.5,'岩場などでは生物に直接触れない。','sea'],
['physalia','beach','カツオノエボシ','🪼',3,3,'漂着した個体にも触れない。','sea'],
['velella','beach','カツオノカンムリ','🪼',8,3,'海岸で見かけても触れない。','sea'],
['coconut','town','ヤシガニの自然毒','🦀',3,3,'沖縄県内で自然毒による食中毒事例がある。自分で安全性を判断しない。','food']];
for(const [id,zone,name,icon,x,z,info,kind] of additions){const snake=kind==='snake',food=kind==='food';const correct=(entries.length%3);let choices=['事故を放置する','探索を優先する'];choices.splice(correct,0,food?'速やかに医療機関へ相談する':snake?'動きを抑え、速やかに救助・医療につなぐ':'安全を確保し、監視員・救助隊へ知らせる');entries.push({id,zone,name,icon,x,z,info,scene:food?'同行者が食後に体調不良を訴えました。':snake?'同行者がヘビにかまれました。':'同行者が海の生物との接触で負傷しました。',choices,correct,why:food?'自然毒が疑われる場合は自己判断せず医療へ。':snake?'毒ヘビの咬傷は緊急の医療対応が必要です。':'安全確保と早期の救助・医療への引き継ぎを優先します。生物によって応急対応は異なります。',src:snake?'okSnake':kind});}
sources.plant=['厚生労働省：有毒植物による食中毒に注意','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/'];
sources.natural=['厚生労働省：自然毒のリスクプロファイル','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/index.html'];
const more=[
['alocasia','forest','クワズイモ','🌿',6.8,8.1,'沖縄でも見られる有毒植物。食用と確実に判断できない植物は食べない。','plant'],
['flower','mainland','スイセン類','🌼',2,3,'花壇で見かける植物にも有毒なものがある。食用植物とは区別する。','plant'],
['veratrum','mainland','バイケイソウ類','🌿',5,2,'山菜採りでは食用と確実に判断できない植物を採らない。','plant'],
['gloriosa','mainland','グロリオサ','🌺',9,3,'園芸植物。食用と混同しないよう保管・栽培場所を分ける。','plant'],
['colchicum','mainland','イヌサフラン','🌷',2,8,'観賞用植物。食用と確実に判断できないものは口にしない。','plant'],
['snowflake','mainland','スノーフレーク','🌼',9,8,'園芸植物。花壇と家庭菜園は区別する。','natural'],
['mush2','mainland','ツキヨタケ','🍄',5,10,'毒キノコ。外見だけで食用かどうか判断しない。','natural'],
['mush3','mainland','クサウラベニタケ','🍄',8,5,'毒キノコ。外見だけで食用かどうか判断しない。','natural'],
['flowerurchin','sea','ラッパウニ','🟣',6,7.8,'沖縄の海の危険生物。海底の生物に触れない。','sea'],
['anemone2','sea','フサウンバチイソギンチャク','🪸',2.5,6.5,'岩場の生物には直接触れない。','sea'],
['medicine','town','医薬品の誤飲','💊',9,9,'医薬品は安全に管理し、他人の薬を使わない。','home'],
['battery','town','ボタン電池の誤飲','🔋',2,9,'中毒だけでなく組織損傷につながる危険がある。子どもの手の届かない場所に保管する。','home']];
for(const [id,zone,name,icon,x,z,info,src] of more){let correct=entries.length%3,choices=['探索を続ける','症状が出るまで放置する'];choices.splice(correct,0,src==='sea'?'安全を確保し、監視員・救助隊へ知らせる':'速やかに医療機関・救急へ相談する');entries.push({id,zone,name,icon,x,z,info,scene:src==='sea'?'同行者が海の生物に接触して負傷しました。':src==='home'?'住民が誤飲した可能性があります。':'同行者が食用と判断できないものを口にしました。',choices,correct,why:'自己判断で放置せず、速やかに専門家・医療につなぐことが重要です。',src});}
const zones={forest:{name:'亜熱帯の森',icon:'🌴',ground:'#5d8650',alt:'#628e54',edge:'#41673e',sky:'#9bbdab',supply:[5,7]},sea:{name:'サンゴ礁の海',icon:'🌊',ground:'#287c96',alt:'#2d879e',edge:'#1b536f',sky:'#a1d6e0',supply:[4,8]},town:{name:'架空の沖縄の街',icon:'🏘',ground:'#aeb69b',alt:'#b6bba6',edge:'#667c70',sky:'#bfd6c4',supply:[3,6]}};
zones.mainland={name:'日本本土・山里（架空）',icon:'🌲',ground:'#718657',alt:'#80965e',edge:'#4e6843',sky:'#c1d6d0',supply:[5,7]};
zones.beach={name:'架空の沖縄ビーチ',icon:'🏖',ground:'#d4b779',alt:'#e4ca91',edge:'#9d8554',sky:'#b0d8e7',supply:[5,8]};
zones.museum={name:"DOKU DOC MUSEUM・展示室",icon:"🏛",ground:"#b8b3a0",alt:"#c7c3b2",edge:"#77796c",sky:"#d0d7cf",supply:[-100,-100]};
const releaseD18='japan'; // build-time setting, never controlled by URL or stored preferences
const asiaZonesD18=new Set(['asia_east','asia_southeast','asia_coast']);
const overseas=new Set(['australia','amazon','reef',...asiaZonesD18]);
const canTravelD18=(id,pro)=>!!zones[id]&&(!overseas.has(id)||(releaseD18==='development'&&(pro||id.startsWith('asia_'))));
Object.assign(zones,{asia_east:{name:'東アジア・里山（架空の研究フィールド）',icon:'🌿',ground:'#708c59',alt:'#829b68',edge:'#445f40',sky:'#c1d6d0',supply:[-100,-100]},asia_southeast:{name:'東南アジア・熱帯林（架空の研究フィールド）',icon:'🌴',ground:'#426e4e',alt:'#52825b',edge:'#34583b',sky:'#a0c8ae',supply:[-100,-100]}});

zones.asia_coast={...zones.beach,name:'東南アジア・海岸（架空の研究フィールド）',icon:'🌊',supply:[-100,-100]};
const isSea=z=>z==='sea'||z==='reef';
const isLand=z=>['forest','mainland','town','beach','australia','amazon',...asiaZonesD18].includes(z);
const bootZone=z=>['forest','mainland','australia','amazon',...asiaZonesD18].includes(z);
Object.assign(zones,{
 australia:{name:'オーストラリア東部・草原（架空）',icon:'🇦🇺',ground:'#ad8153',alt:'#b48c59',edge:'#805d40',sky:'#bbd6e0',supply:[5,8]},
 amazon:{name:'アマゾン・熱帯雨林（架空）',icon:'🌿',ground:'#3e7051',alt:'#477b53',edge:'#315840',sky:'#91b9a4',supply:[5,8]},
 reef:{name:'グレートバリアリーフ（架空）',icon:'🪸',ground:'#397f9c',alt:'#468fa6',edge:'#245a72',sky:'#a6e1e7',supply:[4,8]}
});
/* All dimensions and rates are fictional game units. */
const FIELD014B=100; // legacy base field (fallback only)
const FIELD_D26=Object.freeze({forest:160,sea:160,town:160,beach:160,mainland:240,asia_east:320,asia_southeast:320,asia_coast:320,museum:12});
const fieldSizeD26=z=>FIELD_D26[z]??FIELD014B;
const humanScaleD26=z=>z==='museum'?1:.65;
window.worldScaleD26=()=>({zone:S.zone,extent:fieldSizeD26(S.zone),humanScale:humanScaleD26(S.zone),fictional:true});
const Ocean=(()=>{
 const obstacles=[[1,1],[2,6],[1,9],[4,1],[9,1],[10,4],[10,10],[5,10],[7,9],[3,9],[10,7],[1,4]].map(([x,z],i)=>({x,z,r:.43,height:.7+i%3*.12}));
 for(let x=18;x<fieldSizeD26('sea')-4;x+=11)for(let z=18;z<fieldSizeD26('sea')-4;z+=11)if((x+z)%4===0)obstacles.push({x,z,r:.65,height:.8});
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let target=0,depth=0,vx=0,vz=0,clock=0;
 const reset=()=>{target=depth=vx=vz=clock=0}; const command=d=>target=clamp(target+d,0,3);
 const height=()=>3.1-depth;const status=()=>({depth,target,vx,vz,clock});
 const creatureY=e=>['lion','catfish'].includes(e.id)||['🪼','🐍'].includes(e.icon)?1.05+Math.sin(clock*1.1+e.x)*.23:.12+Math.sin(clock*1.2+e.x)*.06;
 const hazardDistance=(e,x,z)=>Math.hypot(e.x-x,e.z-z,creatureY(e)-height());
 const hit=(x,z,y)=>obstacles.some(o=>y<o.height+.1&&Math.hypot(x-o.x,z-o.z)<o.r+.22);
 function step(dt,x,z,dx,dz){dt=clamp(dt,0,.05);clock+=dt;let next=depth+clamp(target-depth,-1.65*dt,1.65*dt);if(!hit(x,z,3.1-next))depth=next;else target=depth;let len=Math.max(1,Math.hypot(dx,dz)),b=1-Math.exp(-(Math.hypot(dx,dz)>.001?7:10)*dt);vx+=(dx/len*2.35-vx)*b;vz+=(dz/len*2.35-vz)*b;let nx=clamp(x+vx*dt,.45,fieldSizeD26(S.zone)-.45),nz=clamp(z+vz*dt,.45,fieldSizeD26(S.zone)-.45);if(hit(nx,z,height())){nx=x;vx=0}if(hit(nx,nz,height())){nz=z;vz=0}return{x:nx,z:nz}}
 function fish(){return Array.from({length:8},(_,i)=>{let a=clock*.55+i*.31;return{i,x:6+Math.cos(a)*2.2+Math.sin(i*2)*.21,y:1.55+Math.sin(a*1.6+i)*.25,z:6+Math.sin(a)*1.6,heading:Math.atan2(-Math.sin(a)*2.2,Math.cos(a)*1.6),color:i%3===0?'#e8c579':'#78b4c3'}})}
 return{reset,command,status,height,step,creatureY,hazardDistance,obstacles,hit,fish};})();

/* No.007: deterministic environment geometry and collision proxies, fictional game units. */
/* D26: deterministic district plan. Every enlarged field is divided into ~32m districts so the
   100 lessons, field labs, rescue posts and supply posts stay spread out with no blank region. */
const DIST26=(()=>{const cache=new Map();const build=zone=>{const E=fieldSizeD26(zone),out=[];if(zone==='museum')return out;
 const span=Math.max(24,E-24),n=Math.max(1,Math.round(span/32)),step=span/n;
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=12+i*step,z=12+j*step;if(Math.hypot(x-5,z-7)<22)continue;out.push({x,z});}
 return out;};return zone=>{if(!cache.has(zone))cache.set(zone,build(zone));return cache.get(zone);};})();
const districtsD26={};
function districtList26(zone){if(districtsD26[zone])return districtsD26[zone];const land=isLand(zone),list=DIST26(zone),kinds=(zone==='sea'||zone==='reef'||zone==='asia_coast')?['dive','dive','dive','dive']:land?['lab','clinic','supply','house']:['lab','clinic','supply','house'];
 const out=list.map((d,i)=>({x:d.x,z:d.z,kind:kinds[i%kinds.length]}));districtsD26[zone]=out;return out;}
window.districtList26Api=zone=>districtList26(zone).map(d=>({x:d.x,z:d.z,kind:d.kind}));
const DIST_CURSOR26={},DIST_ORDER26={};
function districtOrder26(zone){let o=DIST_ORDER26[zone];if(!o){const l=districtList26(zone);o=l.map((d,i)=>[((i*2654435761)%4294967296)/4294967296,i]).sort((a,b)=>a[0]-b[0]).map(x=>l[x[1]]);DIST_ORDER26[zone]=o;}return o;}
/* D26: one placement routine for every lesson block. Round-robin over the shuffled districts with a
   golden-angle offset inside each; nearest point clear of props, water obstacles, base camp and
   other creatures. Deterministic, never throws. */
function clearAtD26(zone,x,z){const sea=isSea(zone),m=.5;for(const [dx,dz] of [[0,0],[m,0],[-m,0],[0,m],[0,-m]]){const a=x+dx,b=z+dz;if(Land.hit(zone,a,b)||(sea&&Ocean.hit(a,b,0)))return false}return true}
function d26Hash(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function placeD26(zone,id){const E=fieldSizeD26(zone),order=districtOrder26(zone);if(!order.length)return [5,5];
 const D=order.length,seed=d26Hash(zone+'|'+id),first=seed%D;
 const side=DIST_CURSOR26[zone+'|'+first]=(DIST_CURSOR26[zone+'|'+first]||0)+1;
 for(let a=0;a<D*4;a++){const k=(first+((a*7)%D))%D,d=order[k],ring=Math.floor(a/D),slot=DIST_CURSOR26[zone+'|'+k]||0;
  const ang=seed%628/100+slot*2.399963+ring*.62,rad=6.4+2.1*slot+ring*1.6;
  const x=Math.max(1.2,Math.min(E-1.2,d.x+Math.cos(ang)*rad)),z=Math.max(1.2,Math.min(E-1.2,d.z+Math.sin(ang)*rad));
  if(!clearAtD26(zone,x,z))continue;
  if(Math.hypot(x-5,z-5)<3.4||Math.hypot(x-5.85,z-6.55)<3.4)continue;
  if(entries.some(e=>e.zone===zone&&Math.hypot(e.x-x,e.z-z)<2.2))continue;
  DIST_CURSOR26[zone+'|'+k]=slot+1;
  return [x,z];}
 const d=order[first];return [d.x,d.z];}
const Land=(()=>{
 const layouts={forest:[],mainland:[],town:[],beach:[]};if(releaseD18==='development')Object.assign(layouts,{asia_east:[],asia_southeast:[],asia_coast:[],amazon:[],australia:[]});
 const clamp=(v,zone)=>Math.max(.45,Math.min(fieldSizeD26(zone)-.45,v));
 const safe=(zone,x,z,r)=>Math.hypot(x-5,z-5)>r+1.3&&Math.hypot(x-5.85,z-6.55)>r+.65&&Math.hypot(x-z,0)>0.95&&entries.filter(e=>e.zone===zone).every(e=>Math.hypot(x-e.x,z-e.z)>r+1.05)&&Math.hypot(x-zones[zone].supply[0],z-zones[zone].supply[1])>r+.8;
 function add(zone,kind,x,z,w,d,h,force=false){let r=Math.hypot(w,d)/2;if(!force&&!safe(zone,x,z,r))return;const list=layouts[zone];if(list.some(o=>Math.hypot(o.x-x,o.z-z)<(Math.hypot(o.w,o.d)+Math.hypot(w,d))/2+.18))return;list.push({kind,x,z,w,d,h});}
 for(const zone of ['forest','mainland']){for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=1+i*1.85+.18*Math.sin(j*7+i),z=1+j*1.85+.16*Math.cos(i*4+j);add(zone,zone==='forest'?(i+j)%3===0?'palm':'tropical':'pine',x,z,.34,.34,1.6+((i*3+j)%5)*.22);}for(const [x,z] of [[1.1,5.7],[10.8,6.4],[6.9,1],[4.1,10.8]])add(zone,'rock',x,z,.65,.6,.35);}
 for(const [x,z,k,w,d,h] of [[1.4,1.4,'house',1.4,1.2,1.15],[4.1,1.4,'house',1.5,1.35,1.2],[8.1,1.5,'clinic',2,1.5,1.45],[10.5,3.9,'house',1.4,1.2,1.3],[1.3,5.8,'house',1.45,1.3,1.25],[10.4,7,'house',1.6,1.3,1.2],[4,10.5,'lab',1.8,1.5,1.45],[7.2,10.6,'house',1.4,1.3,1.2],[1.2,10.9,'house',1.3,1.25,1.15]])add('town',k,x,z,w,d,h);
 for(const coast of ['beach'])for(const [x,z] of [[1,5],[10,5],[2,10],[10,10],[6.7,9.6]])add(coast,'palm',x,z,.34,.34,2);
 for(const zone of []){
  add(zone,'lab',2,9.7,1.5,1.3,1.25);add(zone,'clinic',9.8,2,1.55,1.25,1.25);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){let x=1.05+i*1.9+.14*Math.sin(j*4+i),z=1.15+j*1.85+.12*Math.cos(i*3+j);if(zone==='australia'&&(i+j)%2!==0)continue;add(zone,(zone==='amazon'||zone==='asia_southeast')?(i+j)%3===0?'palm':'canopy':'eucalyptus',x,z,.34,.34,(zone==='amazon'||zone==='asia_southeast')?2.2+(i+j)%4*.23:1.65+(i+j)%3*.25);}
  for(const [x,z] of [[1.1,6.5],[10.7,6.2],[7.6,1.1]])add(zone,'rock',x,z,.62,.55,.35);
 }
 // D26: field labs, rescue posts and supply posts at district centres; the base camp keeps
 // the doctor, the museum entrance and the first supply box.
 for(const zone of Object.keys(layouts))if(isLand(zone))for(const [i,d] of districtList26(zone).entries()){
  if(d.kind==='supply')continue;add(zone,d.kind,d.x,d.z,3.4,3.0,3.2+(i%3)*.3,true);}
 // No.014-B: generated districts across the whole field, clear of the district centres.
 for(const zone of Object.keys(layouts))for(let gx=16;gx<fieldSizeD26(zone)-4;gx+=8)for(let gz=16;gz<fieldSizeD26(zone)-4;gz+=8){
  if(districtList26(zone).some(d=>Math.hypot(gx-d.x,gz-d.z)<10))continue;
  if(Math.abs(gx-52)<5||Math.abs(gz-52)<5)continue;
  const seed=(gx*71+gz*37+zone.length*19)%17;
  if(zone==='town'){
   if(seed%3===0)continue;
   layouts[zone].push({kind:seed%4===0?'house':seed%4===1?'clinic':'lab',x:gx,z:gz,w:3.1,d:3.0,h:3.4+(seed%3)*.4});
  }else if(['beach','asia_coast'].includes(zone)){
   if(seed%3===0)layouts[zone].push({kind:'palm',x:gx,z:gz,w:.6,d:.6,h:5.5});
   else if(seed%7===0)layouts[zone].push({kind:'rock',x:gx,z:gz,w:1.6,d:1.6,h:.9});
  }else if(seed%5!==0){layouts[zone].push({kind:seed%11===0?'rock':(zone==='amazon'||zone==='asia_southeast')?'canopy':zone==='australia'?'eucalyptus':zone==='mainland'?'pine':seed%3===0?'palm':'tropical',x:gx,z:gz,w:seed%11===0?1.6:.7,d:seed%11===0?1.5:.7,h:seed%11===0?.8:5+(seed%6)});}
 }
 // D27-C: carve the stream/pond corridor (props only, buildings are placed clear of it),
 // then append the fallen logs as solid, walk-around props (kind 'log').
 for(const zone of Object.keys(layouts)){
  const list=layouts[zone],pond=GEO27C.ponds[zone];
  for(let i=list.length-1;i>=0;i--){const o=list[i];if(['lab','clinic','supply','house'].includes(o.kind))continue;
   if(water27C(zone,o.x,o.z)||(pond&&Math.hypot(o.x-pond.x,o.z-pond.z)<pond.r+1.6))list.splice(i,1);}
  for(const l of logs27C(zone,list))list.push({kind:'log',x:l.x,z:l.z,w:Math.abs(Math.cos(l.a))*l.len+.5,d:Math.abs(Math.sin(l.a))*l.len+.5,h:.42,a:l.a,len:l.len,r:l.r});
  for(const b of stones27C(zone,list))list.push({kind:b.kind,x:b.x,z:b.z,w:b.w,d:b.d,h:b.h,a:b.a,stone:b.stone});
 }
 const props=zone=>layouts[zone]||[];
 /* D26: uniform grid (8m cells) so hit/visible/proximity queries touch only local props. */
 const GRID=8,grids=new Map();
 const gridFor=zone=>{let g=grids.get(zone);if(g)return g;g=new Map();const put=(o,cx,cz)=>{const k=cx+','+cz;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(o)};for(const o of props(zone)){put(o,Math.floor(o.x/GRID),Math.floor(o.z/GRID));if(o.w>=GRID||o.d>=GRID)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)put(o,Math.floor(o.x/GRID)+i,Math.floor(o.z/GRID)+j)}grids.set(zone,g);return g};
 const hit=(zone,x,z)=>{const g=gridFor(zone),cx=Math.floor(x/GRID),cz=Math.floor(z/GRID);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const list=g.get((cx+i)+','+(cz+j));if(!list)continue;for(const o of list)if(Math.abs(x-o.x)<o.w/2+.21&&Math.abs(z-o.z)<o.d/2+.21)return true}return false};
 function step(zone,x,z,dx,dz,dt){let n=Math.max(1,Math.hypot(dx,dz));const bound=fieldSizeD26(zone)-.45;const nx=Math.min(bound,clamp(x+dx/n*3.7*dt,zone)),nz=Math.min(bound,clamp(z+dz/n*3.7*dt,zone));if(hit(zone,x,z)){if(!hit(zone,nx,nz))return{x:nx,z:nz}; const score=(a,b)=>{const g=gridFor(zone),cx=Math.floor(a/GRID),cz=Math.floor(b/GRID);let s=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const list=g.get((cx+i)+','+(cz+j));if(!list)continue;for(const o of list)s+=Math.max(0,Math.min(o.w/2+.21-Math.abs(a-o.x),o.d/2+.21-Math.abs(b-o.z)))}return s};if(score(nx,nz)<score(x,z))return{x:nx,z:nz};return{x,z};}if(!hit(zone,nx,z))x=nx;if(!hit(zone,x,nz))z=nz;return{x,z};}
 const path=(zone,x,z)=>zone==='town'?(Math.abs(x-6)<.85||Math.abs(z-6)<.85||x>12&&(Math.abs(x-52)<2||Math.abs(z-52)<2)):bootZone(zone)&&Math.abs(x-z)<.8;
 const visible=(zone,x,z,r=10)=>{const g=gridFor(zone),out=[],n=Math.ceil(r/GRID),cx=Math.floor(x/GRID),cz=Math.floor(z/GRID);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const list=g.get((cx+i)+','+(cz+j));if(!list)continue;for(const o of list)if(Math.hypot(o.x-x,o.z-z)<r)out.push(o)}return out};
 return {props,hit,step,path,visible,gridSize:zone=>({cells:grids.get(zone)?.size||0,props:props(zone).length})};
})();


/* No.008: original educational drafts; fictional positions, not distribution maps. */
Object.assign(sources,{
 marine8:['沖縄の海の危険生物（マリンレジャー振興協会）','https://amp.okinawa/marine-dangerous-species/'],
 plant8:['厚生労働省：有毒植物による食中毒','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/index.html'],
 natural8:['厚生労働省：自然毒のリスクプロファイル','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/'],
 home8:['日本中毒情報センター：家庭内の化学製品','https://www.j-poison-ic.jp/general-public/response-to-a-poisoning-accident/chemical-products/'],
 transfer8:['日本中毒情報センター：容器への移し替え事故','https://www.j-poison-ic.jp/general-public/accidents/pet-bottles/']
});

const lesson8Models={},lesson8Hints={},lesson8Behavior={};
for(const [i,r] of newLessons.entries()){
 const marine=r.src==='marine8',home=r.src==='home8'||r.src==='transfer8';
 const food=['puffer','shellfood','ciguatera','potato','gourd'].includes(r.id);
 const correctText=marine?'安全を確保し、監視員や救急機関に連絡する':home?'製品情報を確認し、中毒相談・救急機関の指示を受ける':'摂取・接触を中止し、速やかに医療へ相談する';
 const distract=marine?['生物の観察を続ける','負傷者を一人にして探索する']:home?['事故状況を確認せず片付ける','本人を一人にして様子を見る']:['同じ食事・観察を続ける','体調の変化を放置する'];
 const correct=i%3,choices=[...distract];choices.splice(correct,0,correctText);
 const why=marine?'二次事故を防ぎ、専門家に引き継ぐ。生物ごとの処置は現地の医療指示に従う。':home?'製品や接触経路で対応が異なる。自己判断の処置を避け、専門家へ情報を伝える。':'自然物でも安全とは限らない。症状が軽くても疑わしい場合は専門家に相談する。';
 const best=placeD26(r.zone,r.id);
 const e={id:r.id,zone:r.zone,name:r.name,icon:r.icon,x:best[0],z:best[1],info:r.info,scene:r.scene.trim(),choices,correct,why,src:r.src};entries.push(e);
 lesson8Models[r.id]=r.model;lesson8Hints[r.id]=r.hint;
 lesson8Behavior[r.id]=marine?(['onioko','smallstone'].includes(r.id)?'bottom-rest':r.id==='worm'?'creep':'fixed'):'fixed';
}

/* No.009: regional training drafts, not medical protocols or distribution maps. */
Object.assign(sources,{});
const worldLessons=[];
for(const [i,[id,zone,name,en,scientific,icon,model,src,info,scene,hint,kind]] of worldLessons.entries()){const best=placeD26(zone,id);
 const good=kind==='snake'?'安全を確保し、動きを抑えて現地の救急医療に連絡する':kind==='marine'?'安全な救助を要請し、現地の救急機関の指示を受ける':'接触を中止し、安全を確保して医療・救急機関に相談する';
 const choices=kind==='snake'?['負傷者に走って移動してもらう','ヘビを捕まえるため追いかける']:kind==='marine'?['生物を探すため潜り直す','負傷者を残して遊泳を続ける']:['原因の生物を素手で探す','症状を放置して探索を続ける'];
 const correct=i%3;choices.splice(correct,0,good);
 entries.push({id,zone,name,icon,scientific,x:best[0],z:best[1],info:info+' 学名・分類：'+scientific,scene,choices,correct,why:'二次事故を防ぎ、現地の専門家に引き継ぐ。個別の応急処置は地域の医療指示に従う。',src});
 lesson8Models[id]=model;lesson8Hints[id]=hint;lesson8Behavior[id]=['elapid','viper','ant'].includes(model)?'regional-roam':'fixed';
}

// D12: toxicology-only playable curriculum; legacy IDs remain in saved progress.
const archivedD12=['battery','soap','shampoo','cosmetic','fragrance'];
const archivedEntriesD12=entries.filter(e=>archivedD12.includes(e.id));
for(let i=entries.length-1;i>=0;i--)if(archivedD12.includes(entries[i].id))entries.splice(i,1);


Object.assign(sources,{"jp_snake":["東久留米市：有毒ヘビへの注意","https://www.city.higashikurume.lg.jp/kurashi/kankyo/shizen/gaichu/1027434.html"],"jp_fly":["厚生労働省：ベニテングタケ","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142728.html"],"jp_scop":["厚生労働省：ハシリドコロ","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079840.html"],"jp_snow":["厚生労働省：スノーフレーク","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082131.html"],"jp_narcissus":["厚生労働省：スイセン","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000075837.html"],"jp_entoloma":["厚生労働省：クサウラベニタケ","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142692.html"],"jp_plants":["厚生労働省：有毒植物による食中毒","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/yuudoku/"],"jp_mushrooms":["厚生労働省：毒キノコによる食中毒","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/kinoko/"],"d14_aconitine":["アコニチン系アルカロイド / Aconitine alkaloids — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082112.html"],"d14_cicutoxin":["シクトキシン類 / Cicutoxins — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082096.html"],"d14_tropane":["トロパンアルカロイド / Tropane alkaloids — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000060246.html"],"d14_veratrum":["バイケイソウ類のアルカロイド / Veratrum alkaloids — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079821.html"],"d14_amatoxin":["アマトキシン類 / Amatoxins — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142727.html"],"d14_trichothecene":["環状トリコテセン類 / Macrocyclic trichothecenes — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000143427.html"],"d14_glycoalkaloid":["ソラニン・チャコニン類 / Potato glycoalkaloids — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082078.html"],"d14_cucurbitacin":["ククルビタシン類 / Cucurbitacins — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079844.html"],"d14_ibotenic":["イボテン酸・ムシモール / Ibotenic acid and muscimol — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142728.html"],"d14_illudin":["イルジン類 / Illudins — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142114.html"],"d14_ustalic":["ウスタリン酸 / Ustalic acid — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142705.html"],"d14_phytolacca":["フィトラッカサポニン類 / Phytolacca saponins — reference","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871.html"]});
const translationD15={};
for(const [id,name,en,icon,model,src,info,infoEN] of domesticTopicsD15){
 const best=placeD26('mainland',id);const snake=id==='jp_mamushi'||id==='jp_yamakagashi';const scene=snake?'同行者が野外でヘビにかまれました。':'同行者が知らない自然物を食べた可能性があります。',good=snake?'安全な場所で安静にし、速やかに119番通報する':'摂取を中止し、速やかに医療機関に相談する',why=snake?'捕獲や自己処置をせず、速やかに医療へ。':'症状を待たず専門家へ相談する。',bad=['探索を優先する','症状が出るまで放置する'],correct=entries.length%3;bad.splice(correct,0,good);entries.push({id,zone:'mainland',name,icon,x:best[0],z:best[1],info,scene,choices:bad,correct,why,src});lesson8Models[id]=model;lesson8Hints[id]=why;lesson8Behavior[id]='fixed';Object.assign(translationD15,{[name]:en,[info]:infoEN,[scene]:snake?'A companion was bitten by a snake.':'A companion may have eaten an unidentified natural item.',[good]:snake?'Keep them still in safety and call 119 promptly.':'Stop ingestion and contact medical professionals promptly.',[why]:snake?'Avoid capture and self-treatment; obtain medical care promptly.':'Consult professionals without waiting for symptoms.','探索を優先する':'Continue exploring first','症状が出るまで放置する':'Wait for symptoms'});
}

Object.assign(sources,{"d16_ok_canetoad":["オオヒキガエル（八重山の外来種教材）・参考資料","https://kyushu.env.go.jp/okinawa/wildlife/mat/m_2_2.html"],"d16_jp_pantherina":["テングタケ・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142712.html"],"d16_jp_hypholoma":["ニガクリタケ・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142698.html"],"d16_jp_pleurocybella":["スギヒラタケ・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000143423.html"],"d16_jp_dokusasako":["ドクササコ・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142713.html"],"d16_jp_digitalis":["ジギタリス・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082060.html"],"d16_jp_oleander":["キョウチクトウ・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082060.html"],"d16_jp_lilyvalley":["スズラン・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082060.html"],"d16_ok_parrotfish":["アオブダイの自然毒・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_03.html"],"d16_ok_boxfish":["ハコフグの自然毒・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_03.html"],"d16_jp_neptunea":["エゾバイ科巻貝の自然毒・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_14.html"],"d16_bufa":["オオヒキガエルの毒成分・医学文献","https://pmc.ncbi.nlm.nih.gov/articles/PMC9832923/"],"d16_ttx":["厚生労働省：フグ毒","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_01.html"],"d16_fly":["厚生労働省：ベニテングタケ","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142728.html"]});
for(const r of topicsD16){const [id,zone,name,en,icon,model,url,info,infoEN]=r;const best=placeD26(zone,id);
const toad=id==='ok_canetoad',scene=toad?'分泌物が口に入った可能性がある人がいます。':'同行者がこの対象による中毒を起こした可能性があります。',good='安全を確保し、速やかに医療機関や中毒相談へ連絡する',why='原因の推測だけで判断せず、事故状況を専門家に伝える。',choices=['探索を優先する','症状が出るまで放置する'],correct=entries.length%3;choices.splice(correct,0,good);entries.push({id,zone,name,icon,x:best[0],z:best[1],info,scene,choices,correct,why,src:'d16_'+id});lesson8Models[id]=model;lesson8Hints[id]=why;lesson8Behavior[id]='fixed';Object.assign(translationD15,{[name]:en,[info]:infoEN,[scene]:toad?'A person may have had toad secretion enter their mouth.':'A companion may have been poisoned by this hazard.',[good]:'Ensure safety and promptly contact medical or poison-control professionals.',[why]:'Report the exposure to professionals rather than guessing the cause.'});}

const questionBankD17={};
for(const [id,name,en,model,info,infoEN,url] of topicsD17){
 const zone='mainland',src='d17_'+id; sources[src]=[name+'・参考資料',url];const best=placeD26('mainland',id);
 const animal=['centipede','hornet','spider'].includes(model),food=['foodfish','shell'].includes(model),icon=animal?(model==='spider'?'🕷':'🐝'):model==='mushroom'?'🍄':food?'🐟':'🌿';
 const scene=name+'に関連する中毒・負傷が疑われます。',sceneEN='Suspected poisoning or injury related to '+en+'.',good='安全を確保し、速やかに医療機関や中毒相談へ連絡する',goodEN='Ensure safety and promptly contact medical or poison-control professionals.',why='原因を推測して自己処置せず、状況を専門家へ伝える。',whyEN='Do not guess the cause or self-treat; report the situation to professionals.';
 const choices=['探索を優先する','症状が出るまで放置する'],correct=entries.length%3;choices.splice(correct,0,good);
 const note=food?'仮想の食品安全展示。':'仮想学習展示。';const noteEN=food?' Virtual food safety exhibit.':' Virtual educational exhibit.';
 entries.push({id,zone,name,icon,x:best[0],z:best[1],info:info+' '+note,scene,choices,correct,why,src});lesson8Models[id]=model;lesson8Hints[id]=why;lesson8Behavior[id]='fixed';
 for(const [j,e] of [[name,en],[info+' '+note,infoEN+noteEN],[scene,sceneEN],[good,goodEN],[why,whyEN]])if(!Object.hasOwn(translationD15,j))translationD15[j]=e;
 const prevent=animal?'触れずに距離を保ち、危険な場所から離れる':food?'食品安全情報を確認し、危険な部位や不明な食品を食べない':'食用と確認できない自然物は採取・摂食しない',preventEN=animal?'Keep away without touching and leave the hazardous area.':food?'Check food safety guidance and avoid hazardous parts or unidentified food.':'Do not collect or eat unidentified natural specimens.';
 questionBankD17[id]=[
 ['毒の知識',name+'について正しい説明は？',info,['見た目だけで安全と断定できる。','毒による健康被害は起こらない。'],info,'Toxin knowledge','Which statement about '+en+' is correct?',infoEN,['Appearance alone establishes safety.','It cannot cause toxin-related harm.'],infoEN,src],
 ['予防',name+'に関わる危険を避けるには？',prevent,['近づいて素手で調べる','根拠なく安全と判断する'],info+' '+prevent,'Prevention','How can you avoid a hazard related to '+en+'?',preventEN,['Approach and inspect with bare hands.','Assume safety without evidence.'],infoEN+' '+preventEN,src],
 ['事故後の情報伝達',name+'に関する事故で専門家に伝えるべき情報は？','対象・接触や摂取の経緯・時刻・現在の症状',['推測した病名だけ','ゲーム内の得点'],why,'Reporting an exposure','What information should be reported after an incident involving '+en+'?','The hazard, exposure circumstances, time and current symptoms.',['Only a guessed diagnosis.','Your game score.'],whyEN,src]
 ];
}
const researchD19=true;
const asiaStationsD18=[];
for(const [i,e] of asiaStationsD18.entries()){
 const [x,z]=placeD26(e.zone,e.id);e.x=x;e.z=z;
}
let zoneIndexD26=null,zoneIndexLen=-1;
function zoneEntriesD26(zone){if(!zoneIndexD26||zoneIndexLen!==entries.length){zoneIndexD26=new Map();zoneIndexLen=entries.length;for(const e of entries){let l=zoneIndexD26.get(e.zone);if(!l)zoneIndexD26.set(e.zone,l=[]);l.push(e)}}const base=zoneIndexD26.get(zone)||[];const more=sightingsForD28C(zone);return more.length?base.concat(more):base}
let selfEntriesD26={},selfLenD26=-1;
function selfEntriesForD26(zone){if(selfLenD26!==entries.length){selfEntriesD26={};selfLenD26=entries.length}let l=selfEntriesD26[zone];if(!l)l=selfEntriesD26[zone]=zoneEntriesD26(zone).filter(e=>selfScenes[e.id]);return l}
const fieldEntriesD18=zone=>asiaZonesD18.has(zone)?(releaseD18==='development'?asiaStationsD18.filter(e=>e.zone===zone):[]):zoneEntriesD26(zone);
if(releaseD18==='japan'){for(let i=entries.length-1;i>=0;i--)if(overseas.has(entries[i].zone))entries.splice(i,1)}
for(const id of overseas)delete zones[id];
applyHabitat27C();
buildTownSightingsD28();
buildRegionalSightingsD28C();
const activeCountD12=list=>entries.filter(e=>list.includes(e.id)).length;
const initial=()=>({version:1,ambientF:false,ambientVolumeF:.4,effectsH:true,effectsVolumeH:.55,musicI:false,musicVolumeI:.28,scenarioDoneD12:{},locale:'ja',quality:'auto',zone:'forest',x:5,z:5,hp:100,rp:0,observed:[],master:[],stock:{beacon:0,guide:1,boots:0,suit:0,docpass:1},usedBoxes:[],avatar:{name:'探検家',color:'#e8ae5d',skin:'#dbad86',hat:'#686b49'},pro:false,difficulty:'easy',equipped:{boots:false,suit:false}});let S=initial();try{const v=(window.__dokuNativeSnapshot?.edition==='japan'?window.__dokuNativeSnapshot:null)??JSON.parse(localStorage.getItem(releaseD18==='japan'?'poison-world-001-japan-d20':'poison-world-001')||'null');if(v&&v.version===1)S={...S,...v};}catch{}S.scenarioDoneD12=S.scenarioDoneD12&&typeof S.scenarioDoneD12==='object'&&!Array.isArray(S.scenarioDoneD12)?Object.fromEntries(Object.entries(S.scenarioDoneD12).filter(([k,v])=>entries.some(e=>e.id===k)&&Array.isArray(v)).map(([k,v])=>[k,[...new Set(v.filter(n=>Number.isInteger(n)&&n>=0&&n<16))]])):{};if(releaseD18==='japan'){for(const k of ['observed','master'])S[k]=Array.isArray(S[k])?[...new Set(S[k].filter(id=>entries.some(e=>e.id===id)))]:[];S.usedBoxes=Array.isArray(S.usedBoxes)?S.usedBoxes.filter(id=>!overseas.has(id)):[];}S.avatar={...initial().avatar,...S.avatar};S.stock={...initial().stock,...S.stock};S.equipped={...initial().equipped,...S.equipped};if(!canTravelD18(S.zone,S.pro)){S.zone='forest';S.x=5;S.z=5;}if(!Number.isFinite(S.x)||!Number.isFinite(S.z)){S.x=5;S.z=5}S.x=Math.max(.45,Math.min(fieldSizeD26(S.zone)-.45,S.x));S.z=Math.max(.45,Math.min(fieldSizeD26(S.zone)-.45,S.z));if(!['auto','low','high'].includes(S.quality))S.quality='auto';let storageOK=true;window.dokuSaveResult=ok=>{storageOK=!!ok};function save(){const payload=JSON.stringify({...S,edition:'japan'});const bridge=window.webkit?.messageHandlers?.dokuSave;if(bridge){try{bridge.postMessage(payload)}catch{storageOK=false};return}try{localStorage.setItem(releaseD18==='japan'?'poison-world-001-japan-d20':'poison-world-001',payload);storageOK=true}catch{storageOK=false}}window.dokuSuspend=()=>{clearInput();save()};


for(const r of newLessons) EN[r.name]=r.en;for(const r of worldLessons)EN[r[2]]=r[3];Object.assign(EN,{'オーストラリア東部・草原（架空）':'Eastern Australia (fictional)','アマゾン・熱帯雨林（架空）':'Amazon rainforest (fictional)','グレートバリアリーフ（架空）':'Great Barrier Reef (fictional)','世界地図 · 地域選択':'World regions','移動する':'Travel','探索中':'Exploring','PRO限定・設定で体験可能':'PRO preview required in settings'});

/* No.010 English lesson drafts, unchanged answer order. */

for(const r of english010){const e=entries.find(e=>e.id===r.id)||archivedEntriesD12.find(e=>e.id===r.id);if(!e){if(releaseD18==='japan')continue;throw Error("Missing translation ID: "+r.id);}EN[e.info]=r.info+(e.scientific?" Scientific name / taxon: "+e.scientific:"");EN[e.scene]=r.scene;EN[lesson8Hints[r.id]]=r.hint;}
Object.assign(EN,{"安全を確保し、監視員や救急機関に連絡する": "Ensure safety and contact lifeguards or emergency services", "製品情報を確認し、中毒相談・救急機関の指示を受ける": "Identify the product and follow poison information or emergency service instructions", "摂取・接触を中止し、速やかに医療へ相談する": "Stop ingestion or contact and promptly seek medical advice", "生物の観察を続ける": "Continue observing the organism", "負傷者を一人にして探索する": "Leave the injured person alone and continue exploring", "事故状況を確認せず片付ける": "Clean up without checking what happened", "本人を一人にして様子を見る": "Leave the person alone and wait", "同じ食事・観察を続ける": "Continue the same meal or observation", "体調の変化を放置する": "Ignore changes in health", "二次事故を防ぎ、専門家に引き継ぐ。生物ごとの処置は現地の医療指示に従う。": "Prevent further incidents and hand over to professionals. Follow local medical instructions for organism-specific care.", "製品や接触経路で対応が異なる。自己判断の処置を避け、専門家へ情報を伝える。": "Responses differ by product and exposure route. Avoid improvised treatment and provide information to professionals.", "自然物でも安全とは限らない。症状が軽くても疑わしい場合は専門家に相談する。": "Natural substances are not necessarily safe. If poisoning is suspected, consult a professional even if symptoms seem mild.", "安全を確保し、動きを抑えて現地の救急医療に連絡する": "Ensure safety, limit movement and contact local emergency medical services", "安全な救助を要請し、現地の救急機関の指示を受ける": "Request safe rescue and follow local emergency service instructions", "接触を中止し、安全を確保して医療・救急機関に相談する": "Stop contact, ensure safety and consult medical or emergency services", "負傷者に走って移動してもらう": "Ask the injured person to run", "ヘビを捕まえるため追いかける": "Chase the snake to capture it", "生物を探すため潜り直す": "Dive again to search for the organism", "負傷者を残して遊泳を続ける": "Leave the injured person and continue swimming", "原因の生物を素手で探す": "Search for the organism with bare hands", "症状を放置して探索を続ける": "Ignore symptoms and continue exploring", "二次事故を防ぎ、現地の専門家に引き継ぐ。個別の応急処置は地域の医療指示に従う。": "Prevent further incidents and hand over to local professionals. Follow regional medical instructions for specific first aid.", "海辺の探索中に危険生物と接触しました。安全を確保して救助を求めましょう。": "You encountered a hazardous organism while exploring the coast. Ensure safety and request rescue.", "ヒント：安全の確保と専門家への早期連絡を優先。": "Hint: Prioritize safety and early contact with professionals.", "描画品質": "Graphics quality", "自動・標準": "Automatic / standard", "軽量": "Low power", "高品質": "High quality", "描画負荷の調整。実機の性能は未確認です。": "Adjust rendering workload. Device performance is not yet verified.", "教材の翻訳は原稿段階です。": "Lesson translations are drafts."});
const locale=()=>Object.hasOwn(LOCALES,S.locale)?S.locale:'ja';
const rtl=()=>['ar','he','fa','ur'].includes(locale());
const coreIndex=Object.fromEntries(LOCALES.ja.slice(1).map((key,i)=>[key,i+1]));
function tr(t){if(locale()!=='ja'&&zones.asia_coast&&t===zones.asia_coast.name)return 'Southeast Asia · fictional coastal field';if(locale()!=='ja'&&zones.asia_east&&t===zones.asia_east.name)return 'East Asia · fictional research field';if(locale()!=='ja'&&zones.asia_southeast&&t===zones.asia_southeast.name)return 'Southeast Asia · fictional research field';if(locale()==='ja'||typeof t!=='string')return t;if(Object.hasOwn(coreIndex,t))return LOCALES[locale()][coreIndex[t]]; if(Object.hasOwn(EN,t))return EN[t]; if(Object.hasOwn(translationD15,t))return translationD15[t];
  let m=t.match(/^(\s*(?:\d+\.\s+|[^\p{L}\p{N}]+))(.+)$/u); if(m&&m[2]!==t){const val=tr(m[2]);if(val!==m[2])return m[1]+val;}
  m=t.match(/^近くに (.+)：観察または救助訓練ができます。$/); if(m)return 'Nearby: '+tr(m[1])+': observation or rescue training is available.';
  m=t.match(/^(.+?)：(.*)$/); if(m&&Object.hasOwn(EN,m[1])&&Object.hasOwn(EN,m[2]))return EN[m[1]]+': '+EN[m[2]];
  for(const k of ['毒・危険対象図鑑','補給パス','ビーコン ×','ガイド ×','ガイドを使用（','ビーコンでゲーム内救助演出を追加（','課金機能なし。PRO体験では上級を選べます。保存：']) if(t.startsWith(k))return EN[k]+t.slice(k.length).replace(/）/g,')').replace('ブラウザ内','Local browser').replace('利用不可','Unavailable');
  m=t.match(/^(\d+) RP 所持。20 RP → ガイド1冊。$/);if(m)return m[1]+' RP available. 20 RP → 1 guide.';
  m=t.match(/^🥾 (所持|未所持) \/ 🥽 (所持|未所持)$/);if(m)return '🥾 '+tr(m[1])+' / 🥽 '+tr(m[2]);
  return t;
}
function setText(node,t){if(node.textContent!==t)node.textContent=t;}
const staticUI={observe:['🔍 ',4],interact:['✚ ',5],supply:['📦 ',6],doctor:['🩺 ',7],travel:['🌍 ',8],bag:['🎒 ',9],book:['📗 ',10],museum:['🏛 ',11],settings:['⚙ ',12],dive:['',13],surface:['',14]};
Object.assign(EN,{'毒キノコが疑われる誤食':'Suspected poisonous mushroom ingestion','家庭内の有害物質誤飲':'Household toxic substance ingestion','別の問題に挑戦':'Try another scenario'});
function localizeStatic(){const a=LOCALES[locale()];document.documentElement.lang=locale();setText($('testNotice'),locale()==='ja'?'医学監修前・開発版':'Unreviewed test build');setText($('orientationNote'),locale()==='ja'?'横画面推奨 · 縦画面でも遊べます':'Landscape recommended · Portrait supported');$('language').textContent='🌐 '+a[0];$('language').setAttribute('aria-label',a[15]);document.querySelectorAll('.stat').forEach((n,i)=>{n.firstChild.nodeValue=a[i+1]});for(const [id,[prefix,i]] of Object.entries(staticUI))setText($(id),prefix+a[i]);setText($('coop'),locale()==='ja'?'🤝 PRO 協力モード':'🤝 PRO co-op');const foot=document.querySelector('.foot');foot.firstChild.nodeValue=locale()==='ja'?'教育用プロトタイプ・医学監修前。実際の事故では現地の救急機関・医療機関の指示に従ってください。':EN['教育用プロトタイプ・医学監修前。実際の事故では現地の救急機関・医療機関の指示に従ってください。'];setText(document.querySelector('.kbd'),locale()==='ja'?' PC：WASD / 矢印キーで移動。':' PC: WASD / arrow keys to move.');$('localeNotice').hidden=locale()==='ja';setText($('localeNotice'),locale()==='en'?'English lesson drafts: '+entries.length+' active topics · Not medically reviewed.':a[0]+' UI preview · Details: English draft / 日本語 fallback · Not medically reviewed.');update();}
function localizeModal(){const panel=document.querySelector('.panel');panel.dir=rtl()?'rtl':'ltr';if(locale()==='ja')return;const walker=document.createTreeWalker(panel,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){if(n.parentElement.closest('[data-no-translate],input,textarea,script,style'))continue;let v=n.nodeValue, t=v.trim();if(!t)continue;let next=tr(t);if(next!==t)n.nodeValue=v.replace(t,next);}for(const img of panel.querySelectorAll('img[alt]'))img.alt=tr(img.alt);}
function languages(){open(locale()==='ja'?'言語 / Language':'Language / 言語',`<p data-no-translate class="localeMeta">日本語：原文（医学監修前） / English: all 69 lesson drafts / Other languages: main UI only; details use English fallback (some interface text may remain Japanese).</p><div class="localeGrid" data-no-translate>${Object.entries(LOCALES).map(([code,v])=>`<button data-locale="${code}" aria-pressed="${code===locale()}">${v[0]}<br><small>${code==='ja'?'原文':code==='en'?'English draft':'UI preview'}</small></button>`).join('')}</div>`);document.querySelectorAll('[data-locale]').forEach(b=>b.onclick=()=>{S.locale=b.dataset.locale;save();localizeStatic();close();});}

const selfScenes={habu:'あなたは探索中に毒ヘビにかまれました。安全な場所で救助を待てる状況です。',jelly:'遊泳中にクラゲに刺されました。近くに監視員がいます。',star:'海中で棘に接触し、痛みが出ました。安全に海から上がれる状況です。',octo:'海辺でタコにかまれました。近くに同行者がいます。'};for(const e of entries)if(['snake','okSnake','sea','jp_snake'].includes(e.src)&&!selfScenes[e.id])selfScenes[e.id]='探索中に危険生物との接触で負傷しました。安全を確保して対応を選びましょう。';for(const r of newLessons.filter(r=>r.src==='marine8')) selfScenes[r.id]='海辺の探索中に危険生物と接触しました。安全を確保して救助を求めましょう。';let contactSeen=new Set();let busy=false, modalKind='', current=null, move=new Set(), last=performance.now(), notice='', noticeUntil=0;
function say(t){notice=t;noticeUntil=performance.now()+4500;$('message').textContent=tr(t)}function near(){return fieldEntriesD18(S.zone).sort((a,b)=>dist(a)-dist(b))[0]}function dist(e){return Math.hypot(e.x-S.x,e.z-S.z)}function boxDist(){const [x,z]=zones[S.zone].supply;return Math.hypot(x-S.x,z-S.z)}
function update(){$('dive').hidden=$('surface').hidden=!isSea(S.zone);const hud=$('oceanHUD');hud.hidden=!isSea(S.zone);if(!hud.hidden){const o=Ocean.status();hud.textContent=(locale()==='ja'?'水深（ゲーム） ':'Depth (game) ')+o.depth.toFixed(1)+' / 3.0 · '+(locale()==='ja'?'目標 ':'Target ')+o.target.toFixed(1)}const n=near(),o27=observable27();$('hp').textContent=S.hp;$('hpbar').style.width=S.hp+'%';$('points').textContent=S.rp+' RP';$('count').textContent=activeCountD12(S.master)+' / '+entries.length;$('zoneLabel').textContent=zones[S.zone].icon+' '+tr(zones[S.zone].name)+' · '+(S.avatar.name==='探検家'?tr(S.avatar.name):S.avatar.name);$('planBadge').textContent='3D EXPLORATION';$('observe').disabled=S.zone==='museum'?!(nearestExhibit7()&&dist(nearestExhibit7())<2):!(D27Z.has(S.zone)?o27:n&&dist(n)<2);$('interact').disabled=!!n?.research||!(n&&dist(n)<2);$('supply').disabled=asiaZonesD18.has(S.zone)||boxDist()>1.6||S.usedBoxes.includes(S.zone);if(performance.now()>noticeUntil)$('message').textContent=tr(S.zone==='museum'?'獲得済みの仮想展示。地域ボタンで探索へ戻れます。':n&&dist(n)<2?(n.research?(locale()==='ja'?'研究地点：観察のみ':'Research station: observation only'):'近くに '+n.name+'：観察または救助訓練ができます。'):boxDist()<1.6&&!S.usedBoxes.includes(S.zone)?'補給箱を発見！':'自由探索中。生物のマーカーや補給箱を探そう。');const hint=$('exploreHint27');if(hint)hint.textContent=exploreHint27();}
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function open(title,html,kind='normal',closable=true){setQuickMenu(false);clearInput();busy=true;modalKind=kind;$('modalTitle').textContent=title;$('modalBody').innerHTML=html;$('close').hidden=!closable;$('overlay').hidden=false;localizeModal();}function close(){busy=false;modalKind='';$('overlay').hidden=true;current=null;update();}function link(e){let [n,u]=sources[e.src];return `<a class="source" href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`}function tile(title,content){return `<div class="tile"><h3>${title}</h3>${content}</div>`}function btn(id,label,cls=''){return `<button id="${id}" class="${cls}">${label}</button>`}

// D14: region-independent poison dictionary, stable links, no unlock or reward changes.

toxinLexD14.push(...[["aconitine","神経","Neural","アコニチン系アルカロイド","Aconitine alkaloids","トリカブト aconite",["aconite"],"神経や心臓の電気的な働きに影響する。","Affect electrical signalling in nerves and the heart.","しびれ、不整脈など。","Numbness and abnormal heart rhythm may occur.","食用と確実に分からない野草を食べない。","Do not eat unidentified wild plants.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082112.html"],["cicutoxin","神経","Neural","シクトキシン類","Cicutoxins","ドクゼリ water hemlock",["waterhemlock"],"神経の働きを乱す。","Disrupt nervous system function.","けいれんや意識の異常など。","Convulsions and altered consciousness may occur.","水辺の野草を自己判断で食用にしない。","Do not assume waterside wild plants are edible.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082096.html"],["tropane","神経","Neural","トロパンアルカロイド","Tropane alkaloids","チョウセンアサガオ ハシリドコロ Datura Scopolia",["datura","jp_scopolia"],"アトロピンやスコポラミンなどは神経伝達に影響する。","Atropine and scopolamine affect neurotransmission.","口の渇き、意識の異常など。","Dry mouth and altered consciousness may occur.","園芸植物や野草を食用と混同しない。","Keep ornamental and unidentified wild plants separate from food.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000060246.html"],["veratrum","循環器","Cardiovascular","バイケイソウ類のアルカロイド","Veratrum alkaloids","バイケイソウ protoveratrine",["veratrum"],"心臓や神経の機能に影響する成分を含む。","Contain compounds affecting heart and nerve function.","吐き気、血圧低下など。","Nausea and low blood pressure may occur.","加熱すれば安全という考えを避ける。","Do not assume cooking makes poisonous plants safe.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079821.html"],["amatoxin","細胞・臓器","Cell / organ","アマトキシン類","Amatoxins","ドクツルタケ amanitin",["amanita"],"細胞の正常な働きを阻害し、臓器を傷つけることがある。","Can disrupt cell function and damage organs.","消化器症状や肝・腎障害など。","Digestive symptoms and liver or kidney damage may occur.","疑わしい誤食は症状を待たず医療に相談する。","Seek medical advice after suspected ingestion without waiting for symptoms.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142727.html"],["trichothecene","細胞・臓器","Cell / organ","環状トリコテセン類","Macrocyclic trichothecenes","カエンタケ fire coral fungus",["kaentake"],"細胞の働きに重大な影響を与える毒成分群。","A toxin group that can seriously disrupt cell function.","皮膚の刺激や重い全身症状など。","Skin irritation and serious systemic illness may occur.","見慣れないキノコに触れず、食べない。","Do not handle or eat unfamiliar fungi.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000143427.html"],["glycoalkaloid","消化器","Digestive","ソラニン・チャコニン類","Potato glycoalkaloids","ジャガイモ potato solanine chaconine",["potato"],"ジャガイモに含まれる自然毒の一群。","Natural toxins found in potatoes.","吐き気、腹痛など。","Nausea and abdominal pain may occur.","食品安全情報に従い、緑化や芽に注意する。","Follow food safety advice about greening and sprouts.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082078.html"],["cucurbitacin","消化器","Digestive","ククルビタシン類","Cucurbitacins","ユウガオ bottle gourd",["gourd"],"ウリ科植物に含まれることがある苦味成分群。","Bitter compounds that may occur in cucurbit plants.","腹痛、嘔吐、下痢など。","Abdominal pain, vomiting and diarrhoea may occur.","異常に苦い料理は食べ続けず、提供を中止する。","Stop eating and serving unusually bitter dishes.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079844.html"],["ibotenic","神経","Neural","イボテン酸・ムシモール","Ibotenic acid and muscimol","ベニテングタケ fly agaric",["jp_flyagaric"],"神経系の受容体に作用する。","Act on receptors in the nervous system.","意識や行動の異常、消化器症状など。","Altered consciousness or behaviour and digestive symptoms may occur.","野生キノコを外見だけで食用と判断しない。","Never judge wild mushrooms edible from appearance alone.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142728.html"],["illudin","消化器","Digestive","イルジン類","Illudins","ツキヨタケ Omphalotus",["mush2"],"ツキヨタケに含まれる毒成分群。","Toxic compounds found in moonlight mushrooms.","嘔吐、下痢、腹痛など。","Vomiting, diarrhoea and abdominal pain may occur.","採取したキノコの食用判断を外見だけで行わない。","Do not identify edible wild mushrooms by appearance alone.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142114.html"],["ustalic","消化器","Digestive","ウスタリン酸","Ustalic acid","カキシメジ Tricholoma",["omphalotus"],"カキシメジに含まれる毒成分。","A toxin found in poisonous Tricholoma mushrooms.","嘔吐、腹痛など。","Vomiting and abdominal pain may occur.","野生キノコは確実に食用と分からなければ食べない。","Avoid wild mushrooms unless reliably identified as edible.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142705.html"],["phytolacca","消化器","Digestive","フィトラッカサポニン類","Phytolacca saponins","ヨウシュヤマゴボウ pokeweed",["pokeweed"],"ヨウシュヤマゴボウに含まれる毒性成分群。","Toxic compounds found in American pokeweed.","嘔吐、下痢など。","Vomiting and diarrhoea may occur.","似た名前の食品と混同しない。","Do not confuse plants with similarly named foods.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079871.html"]]);
for(const r of toxinLexD14){if(r[0]==='oxalate')r[6]=r[6].filter(id=>id!=='flower');if(r[0]==='lycorine'){for(const id of ['lycoris','snowflake'])if(!r[6].includes(id))r[6].push(id)}if(r[0]==='snakevenom'||r[6].includes('habu')){for(const id of ['jp_mamushi','jp_yamakagashi'])if(!r[6].includes(id))r[6].push(id)}}
Object.assign(sources,{"d14_bufadienolides":["ブファジエノリド類・参考資料","https://pmc.ncbi.nlm.nih.gov/articles/PMC9832923/"],"d14_cardiacglycosides":["植物の強心配糖体・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082060.html"],"d14_palytoxinlike":["パリトキシン様毒・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_03.html"],"d14_tetramine":["テトラミン・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_14.html"],"d14_acromelic":["アクロメリン酸類・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142713.html"],"d14_fasciculol":["ファシキュロール類など・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142698.html"],"d14_pleurocybella_unknown":["スギヒラタケの毒性（未解明）・参考資料","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000143423.html"]});
toxinLexD14.push(...[["bufadienolides","循環器","Cardiovascular","ブファジエノリド類","Bufadienolides","ブファジエノリド類 Bufadienolides",["ok_canetoad"],"心臓の機能に影響しうる成分群。","A group of compounds that can affect cardiac function.","誤食などで重い中毒のおそれ。","Ingestion may cause serious poisoning.","分泌物を口や目に入れず、ペットを近づけない。","Avoid oral or eye exposure and keep pets away.","https://pmc.ncbi.nlm.nih.gov/articles/PMC9832923/"],["cardiacglycosides","循環器","Cardiovascular","植物の強心配糖体","Plant cardiac glycosides","植物の強心配糖体 Plant cardiac glycosides",["jp_digitalis","jp_oleander","jp_lilyvalley"],"心臓の電気的な働きや収縮に影響する。","Can affect cardiac electrical activity and contraction.","消化器症状、不整脈など。","Digestive symptoms and arrhythmias may occur.","観賞用と食用を分ける。","Separate ornamental plants from food plants.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082060.html"],["palytoxinlike","細胞・臓器","Cell / organ","パリトキシン様毒","Palytoxin-like toxins","パリトキシン様毒 Palytoxin-like toxins",["ok_parrotfish","ok_boxfish"],"原因魚の摂食による重い中毒が報告されている。","Serious poisoning has been reported after eating implicated fish.","筋肉痛など。","Muscle pain and other symptoms may occur.","自己判断による食用判断を避ける。","Avoid eating fish based on guesswork.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_03.html"],["tetramine","神経","Neural","テトラミン","Tetramine","テトラミン Tetramine",["jp_neptunea"],"神経の働きに影響する。","Affects nervous system function.","めまい、視覚の異常など。","Dizziness and visual disturbances may occur.","種類・食品安全情報を確認する。","Consult authoritative food safety guidance.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_14.html"],["acromelic","神経","Neural","アクロメリン酸類","Acromelic acids","アクロメリン酸類 Acromelic acids",["jp_dokusasako"],"神経系への作用が知られる。","Known to affect the nervous system.","手足の強い痛みなど。","Severe extremity pain may occur.","不明な野生キノコを食べない。","Do not eat unidentified wild mushrooms.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142713.html"],["fasciculol","消化器","Digestive","ファシキュロール類など","Fasciculols and related compounds","ファシキュロール類など Fasciculols and related compounds",["jp_hypholoma"],"複数の毒性成分が報告されている。","Multiple toxic compounds have been reported.","嘔吐や下痢など。","Vomiting and diarrhoea may occur.","食用種との混同を防ぐ。","Avoid confusion with edible fungi.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000142698.html"],["pleurocybella_unknown","神経","Neural","スギヒラタケの毒性（未解明）","Angel wings toxicity (uncertain)","スギヒラタケの毒性（未解明） Angel wings toxicity (uncertain)",["jp_pleurocybella"],"原因毒は確定していない。","The responsible toxin is not established.","急性脳症の報告がある。","Acute encephalopathy has been reported.","公的な摂食注意情報に従う。","Follow official consumption advisories.","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000143423.html"]]);
toxinLexD14.find(r=>r[0]==="ibotenic")[6].push("jp_pantherina");

for(const row of toxinLexD14)sources['d14_'+row[0]]=[row[3]+' / '+row[4]+' — reference',row[13]];
function lexEntriesD14(q='',cat='all'){const term=q.trim().normalize('NFKC').toLowerCase();return toxinLexD14.filter(r=>(cat==='all'||r[1]===cat)&&(!term||[...r.slice(1,6),...r.slice(7,13),...r[6].map(id=>entries.find(e=>e.id===id)?.name||id)].join(' ').normalize('NFKC').toLowerCase().includes(term)))}
function toxinLexiconD14(initial='',topicId=''){const ja=locale()==='ja',cats=[...new Map(toxinLexD14.map(r=>[r[1],r[2]])).entries()];open(ja?'毒成分・作用辞典':'Toxin & effects dictionary',`<section data-no-translate><p class="muted">${ja?'毒のしくみを学ぶ教育資料。症状から原因を診断するものではありません。実際の事故では救急機関・医療機関の指示に従ってください。':'Educational reference, not a diagnosis or treatment guide. Follow emergency and medical professionals in a real incident.'}</p><label class="formrow">${ja?'検索':'Search'}<input id="lexQuery14" type="search" placeholder="${ja?'毒成分・生物名':'Toxin or organism'}" value="${esc(initial)}"></label><label class="formrow">${ja?'分類':'Category'}<select id="lexCat14"><option value="all">${ja?'すべて':'All'}</option>${cats.map(([j,e])=>`<option value="${esc(j)}">${esc(ja?j:e)}</option>`).join('')}</select></label><p id="lexCount14" role="status"></p><div id="lexResults14"></div>${btn('lexBack14',ja?'図鑑へ戻る':'Back to field guide','primary')}</section>`);function refresh(){const list=lexEntriesD14($('lexQuery14').value,$('lexCat14').value).filter(r=>!topicId||r[6].includes(topicId));$('lexCount14').textContent=list.length+' / '+toxinLexD14.length;$('lexResults14').innerHTML=list.map(r=>{const n=ja?0:1;const rel=r[6].map(id=>entries.find(e=>e.id===id)).filter(Boolean);return `<article class="tile"><h3>${esc(r[3+n])}</h3><p class="muted">${esc(r[4-n])} · ${esc(r[1+n])}</p><div class="lexFlow14"><b>${ja?'毒・曝露':'Exposure'}</b><span>→</span><b>${ja?'作用':'Effect'}</b><span>→</span><b>${ja?'安全確保':'Safety'}</b></div><p><b>${ja?'作用':'Mechanism'}：</b>${esc(r[7+n])}</p><p><b>${ja?'症状例':'Possible effects'}：</b>${esc(r[9+n])}</p><p><b>${ja?'予防':'Prevention'}：</b>${esc(r[11+n])}</p><p>${ja?'関連教材':'Related topics'}：${rel.map(e=>esc(ja?e.name:tr(e.name))).join(' / ')}</p>${rel.filter(e=>S.observed.includes(e.id)).map(e=>`<button data-lexmodel14="${esc(e.id)}">${ja?'3D観察':'3D observation'} · ${esc(ja?e.name:tr(e.name))}</button>`).join('')}${link({src:'d14_'+r[0]})}</article>`}).join('')||`<p>${ja?'該当なし':'No matches'}</p>`;document.querySelectorAll('[data-lexmodel14]').forEach(b=>b.onclick=()=>openSpecimen7(entries.find(e=>e.id===b.dataset.lexmodel14),'book'))} $('lexQuery14').oninput=()=>{topicId='';refresh()};$('lexCat14').onchange=refresh;$('lexBack14').onclick=book;refresh()}
for(const r of lexD17){toxinLexD14.push(r);sources['d14_'+r[0]]=[r[3]+'・参考資料',r[13]]}
for(const r of toxinLexD14){const add={amatoxin:['d17_verna','d17_galerina'],tropane:['d17_brugmansia'],oxalate:['d17_arisaema'],lycorine:['d17_zephyranthes'],ttx:['d17_kinshibai']}[r[0]]||[];for(const id of add)if(!r[6].includes(id))r[6].push(id)}
window.lexStatusD14=()=>({records:toxinLexD14.length,categories:[...new Set(toxinLexD14.map(r=>r[1]))],related:toxinLexD14.every(r=>r[6].every(id=>entries.some(e=>e.id===id))),sources:toxinLexD14.every(r=>sources['d14_'+r[0]]),questions:Object.keys(questionsExtraD14).length});

function toxinCardD12(e){const d=toxinFactsD12[e.id],ja=locale()==='ja',linked=toxinLexD14.some(r=>r[6].includes(e.id)),lexLink=linked?`<div data-no-translate><button data-lex-topic14="${esc(e.id)}">${ja?'📚 関連する毒成分・作用':'📚 Related toxins and effects'}</button></div>`:'';return (d?`<div class="tile" data-no-translate><b>${locale()==='ja'?'毒の知識':'Toxin knowledge'}</b><p>${esc(d[locale()==='ja'?0:1])}</p>${link({src:d[2]})}</div>`:'')+lexLink}
$('modalBody').addEventListener('click',event=>{const b=event.target.closest('[data-lex-topic14]');if(b){const e=entries.find(e=>e.id===b.dataset.lexTopic14);if(e)toxinLexiconD14('',e.id)}});
function modelPreview(id){const ja=locale()==='ja';return `<div class="observe7"><canvas class="model-preview" data-model="${esc(id)}" width="640" height="360" aria-label="3D model"></canvas><div class="observe7controls" data-no-translate><button data-zoom7="-1" aria-label="${ja?'縮小':'Zoom out'}">−</button><button data-zoom7="1" aria-label="${ja?'拡大':'Zoom in'}">＋</button><button data-zoom7="0" aria-label="${ja?'初期位置':'Reset camera'}">↺</button><span data-preview7-status role="status">${ja?'3D観察':'3D observation'}</span></div><p class="model-note" data-no-translate>${ja?'ドラッグで回転・拡大縮小。仮想観察モデル（実物の識別には使えません）':'Drag to orbit; zoom in/out. Virtual model, not for identification.'}</p>${(['seasnake','d17_hornet'].includes(id)||id.startsWith('d20_'))?`<p class="model-note" data-no-translate>${ja?'生成参考モデル。種・実寸・運動は未監修。':'Generated reference model; identity, actual size and motion unverified.'}</p>`:''}${id==='cone'?`<p class="model-note" data-no-translate>${ja?'貝殻のみのモデルです。生きた個体の形・安全性を示しません。':'Shell-only model; does not represent a live animal or establish safety.'}</p>`:''}</div>`}
function observe(){if(asiaZonesD18.has(S.zone)){let e=near();if(e&&dist(e)<2)openAsiaStationD18(e);return}if(S.zone==='museum'){let e=nearestExhibit7();if(e&&dist(e)<2)openSpecimen7(e,'museum');return}let e=D27Z.has(S.zone)?observable27():near();if(!e||(!D27Z.has(S.zone)&&dist(e)>=2))return;let fresh=!S.observed.includes(e.id);if(fresh){S.observed.push(e.id);S.rp+=10;save();AudioH.effect('observe')}open(e.icon+' '+e.name,`<p class="good">${fresh?'観察記録を獲得！ +10 RP':'観察記録済み'}</p>${modelPreview(e.id)}<p>${e.info}</p>${habitatNote27(e)}${toxinCardD12(e)}<p class="muted">ゲーム内の仮想観察です。現実では近づかないでください。</p>${link(e)}${btn('done','探索へ戻る','primary')}`);$('done').onclick=close;update()}
function startTraining(){let e=near();if(!e||e.research||dist(e)>=2)return;begin(e)}
// D12: scenario bank; base scenario remains first, variants explicitly selectable, one-time rewards unchanged.
sources.okinawaJelly12=['沖縄県：ハブクラゲ等の応急処置','https://www.pref.okinawa.lg.jp/iryokenko/eiseiyakuji/1006591/1004579.html'];

Object.assign(sources,{"puffer12":["厚生労働省：フグ毒","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_01.html"],"ciguatera12":["厚生労働省：シガテラ毒","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_02.html"],"shellfish12":["厚生労働省：麻痺性貝毒","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_09.html"],"shellaccum12":["厚生労働省：貝毒","https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/03.html"],"chem12":["日本中毒情報センター：家庭内の化学製品","https://www.j-poison-ic.jp/general-public/response-to-a-poisoning-accident/chemical-products/"]});
Object.assign(questionBankD12,{"puffer":[["毒の知識","フグの自然毒を学びます。代表的な毒成分はどれですか？","テトロドトキシン",["食品用の食塩","ビタミンC"],"フグにはテトロドトキシンを持つ種類があります。自己判断で食用にしません。","Toxin knowledge","What is a representative toxin associated with pufferfish?","Tetrodotoxin",["Table salt","Vitamin C"],"Some pufferfish contain tetrodotoxin. Do not decide edibility yourself.","puffer12"]],"ciguatera":[["毒の知識","シガテラ食中毒に関係する毒は？","シガトキシン類",["食物繊維","カルシウム"],"魚に蓄積される自然毒が原因です。見た目で安全性を判断しません。","Toxin knowledge","Which toxins are associated with ciguatera poisoning?","Ciguatoxins",["Dietary fibre","Calcium"],"Naturally occurring toxins accumulate in fish. Appearance alone cannot establish safety.","ciguatera12"]],"shellfood":[["毒の知識","二枚貝の貝毒はどのように蓄積することがありますか？","有毒なプランクトンを餌として取り込む",["殻の色が変わるだけ","潮の満ち引きだけで必ず発生する"],"二枚貝は有毒なプランクトンを取り込んで毒を蓄積することがあります。食品安全情報に従います。","Toxin knowledge","How can bivalves accumulate marine toxins?","By feeding on toxin-containing plankton",["Only by changing shell colour","Always from the tides alone"],"Bivalves can accumulate toxins from plankton. Follow food safety guidance.","shellaccum12"]],"bleach":[["毒の知識","塩素系漂白剤の成分は製品によって異なります。事故時に何を確認しますか？","実際の製品表示と接触の状況",["容器の色だけ","製品とは関係のない情報だけ"],"製品によって成分や濃度が異なります。表示を確認し専門家に伝えます。","Toxin knowledge","What information matters after an accident involving a household bleach?","The product label and circumstances of exposure",["Only the container colour","Only unrelated information"],"Ingredients and concentration vary by product. Report the label to professionals.","chem12"]],"kerosene":[["種類別判断","灯油を誤飲した疑いがあり、相談窓口へ連絡できます。","自己判断で吐かせず専門家の指示を受ける",["本人を一人にして放置する","全ての誤飲に同じ処置をする"],"灯油が気道に入ると肺を傷めるおそれがあります。自己判断で吐かせません。","Species-specific care","Kerosene ingestion is suspected and professional advice is available.","Do not induce vomiting on your own; follow professional advice",["Leave the person alone","Use the same treatment for all ingestions"],"Kerosene can injure the lungs if aspirated. Do not induce vomiting on your own.","home"]]});
// D13: species-specific toxicology; append to existing scenario IDs without renumbering.
Object.assign(sources,{marine13:['沖縄県：海のキケン生物','https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005068/1005069.html'],habu13:['沖縄県：ハブについて','https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005847.html'],alocasia13:['厚生労働省：クワズイモ','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000075832.html'],reef13:['沖縄県内の海洋危険生物図鑑（マリンレジャー振興協会）','https://amp.okinawa/marine-dangerous-species/']});

Object.assign(sources,{octo13:["長崎大学：ヒョウモンダコの毒","https://www.nagasaki-u.ac.jp/ja/science/science168.html"],coconut13:["沖縄県：食中毒に関する情報","https://www.pref.okinawa.jp/kurashikankyo/shoku/1004101/1018584/1041362.html"]});
Object.assign(questionsExtraD13,{"octo":["毒成分","ヒョウモンダコの仲間が持つ代表的な神経毒は？","テトロドトキシン",["ビタミンC","食塩"],"フグ毒と共通するテトロドトキシンが知られています。咬傷を軽く見ず救急医療へつなぎます。","Toxin knowledge","Which neurotoxin is associated with blue-ringed octopuses?","Tetrodotoxin",["Vitamin C","Table salt"],"Tetrodotoxin is also associated with pufferfish. Do not underestimate bites; seek emergency care.","octo13"],"shellfood":["毒成分","麻痺性貝毒の成分の一例は？","サキシトキシン",["クエン酸","食物繊維"],"麻痺性貝毒にはサキシトキシン類などが含まれます。採取や食用の判断は公的な食品安全情報に従います。","Toxin knowledge","Which is an example of a paralytic shellfish toxin?","Saxitoxin",["Citric acid","Dietary fibre"],"Saxitoxin is one of the paralytic shellfish toxins. Follow official food safety guidance.","shellfish12"],"coconut":["毒の蓄積","ヤシガニの自然毒はどのように蓄積すると考えられていますか？","有毒な植物などを食べて毒を蓄積する",["体が大きいだけで必ず毒が生じる","殻の色から無毒と断定できる"],"沖縄県は有毒な植物の摂取による蓄積の可能性を示しています。見た目や俗説で食用の安全性を判断しません。","Toxin accumulation","How may coconut crabs accumulate toxins?","By consuming toxin-containing plants",["Large body size always creates toxins","Shell colour proves safety"],"Okinawa Prefecture identifies consumption of toxic plants as a possible route. Do not rely on appearance or folklore.","coconut13"]});
for(const [id,r] of Object.entries(questionsExtraD13))if(!toxinFactsD12[id])toxinFactsD12[id]=[r[4],r[9],r[10]];
for(const id of ["octo","shellfood","coconut"]){let r=questionsExtraD13[id];toxinFactsD12[id]=[r[4],r[9],r[10]];}
Object.assign(sources,{"d15_ok_snake":["沖縄県：ハブの分布","https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005049/1005057.html"],"d15_ok_sting":["沖縄県：生活衛生Q＆A","https://www.pref.okinawa.jp/iryokenko/eiseiyakuji/1006591/1004579.html"],"d15_ok_star":["沖縄県警察：オニヒトデ","https://www.police.pref.okinawa.jp/docs/2015022300081/"],"d15_ok_catfish":["沖縄県警察：ゴンズイ","https://www.police.pref.okinawa.jp/docs/2015022300036/"],"d15_ok_rockfish":["沖縄県警察：オニダルマオコゼ","https://www.police.pref.okinawa.jp/docs/2015022300067/"]});



const regionD12=new Set(['forest','sea','beach','town']);
function questionsD12(e){e=e.curriculumEntryD28||e;if(!regionD12.has(e.zone)&&e.zone!=="mainland")return [];let k=['snake','okSnake'].includes(e.src)||e.id==='seasnake'?'snake':['sea','marine8'].includes(e.src)?'marine':['home','home8','transfer8'].includes(e.src)?'chemical':'food';let special=e.id==='alocasia'?'plant':e.id;return [...(topicsD16.some(r=>r[0]===e.id)?[]:e.zone==="mainland"?(questionBankD15[e.id]||[]):[...questionBankD12[k],...(special!==k&&questionBankD12[special]?questionBankD12[special]:[]),...(questionsExtraD13[e.id]?[questionsExtraD13[e.id]]:[]),...(questionsExtraD14[e.id]?[questionsExtraD14[e.id]]:[]),...(okQuestionsD15[e.id]||[])]),...(questionBankD16[e.id]||[]),...(questionBankD17[e.id]||[])].map((r,i)=>{let c=(e.id.length+i)%3,choices=r[3].slice(),en=r[8].slice();choices.splice(c,0,r[2]);en.splice(c,0,r[7]);return {label:r[0],scene:r[1],choices,correct:c,why:r[4],src:r[10],en:{label:r[5],scene:r[6],choices:en,why:r[9]}}})}
const textD12=(q,k)=>locale()==='ja'?q[k]:q.en[k];
function begin(e,self=false,variant=-1){if(!e||e.research||!entries.some(v=>v.id===e.id)||archivedD12.includes(e.id))return;let variants=questionsD12(e);if(!Number.isInteger(variant)||variant<0||variant>=variants.length||self)variant=-1;current={e,answered:false,self,docHint:false,variant,q:variant<0?null:variants[variant]};showTraining()}
window.curriculumStatusD12=()=>({active:entries.length,archived:archivedEntriesD12.map(e=>e.id),okinawa:entries.filter(e=>regionD12.has(e.zone)).length,variants:entries.reduce((n,e)=>n+questionsD12(e).length,0),base:entries.length});
function showTraining(){let e=current.e,q=current.q,variants=questionsD12(e),ja=locale()==='ja';open(current.self?'緊急！アバターの負傷':'救助シミュレーション',`<span class="tag">架空の事故・実際の事故には使用しないでください</span><h3>${e.icon} ${e.name}</h3><p>${q?esc(textD12(q,'scene')):current.self?selfScenes[e.id]:e.scene}</p><h3>最初の行動は？</h3>${(q?textD12(q,'choices'):e.choices).map((t,i)=>`<button class="choice" data-answer="${i}">${i+1}. ${esc(t)}</button>`).join('')}${!current.self&&variants.length?`<div data-no-translate><label>${ja?'問題パターン':'Scenario'} (${(S.scenarioDoneD12[e.id]||[]).filter(n=>n<variants.length).length}/${variants.length}) <select id="scenarioD12"><option value="-1" ${current.variant<0?'selected':''}>${ja?'基本問題':'Basic scenario'}</option>${variants.map((v,i)=>`<option value="${i}" ${current.variant===i?'selected':''}>${S.scenarioDoneD12[e.id]?.includes(i)?'✓ ':''}${i+2}. ${esc(textD12(v,'label'))}</option>`).join('')}</select></label></div>`:''}<button id="hint" ${S.stock.guide<=0?'disabled':''}>📗 ガイドを使用（${S.stock.guide}）</button><div id="hintText" class="muted"></div>${doctorCard("困ったら相談してね。安全を確保することが大切だよ。") }<div class="docline"><button id="doctorHint">博士にヒントを聞く（無料）</button><button id="doctorHelp">博士に救助を頼む</button></div><div id="doctorText" class="docstatus"></div>`, 'training',false);document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>answer(Number(b.dataset.answer)));if($('scenarioD12'))$('scenarioD12').onchange=()=>begin(e,false,Number($('scenarioD12').value));$('doctorHint').onclick=()=>{current.docHint=true;$('doctorText').textContent=q?(ja?'安全を確保し、原因を増やさず専門家の指示を考えよう。':'Consider avoiding further exposure and following professional guidance.'):docHint(e);$('doctorHint').disabled=true};$('doctorHelp').onclick=()=>doctorRescue();$('hint').onclick=()=>{if(S.stock.guide<1)return;S.stock.guide--;save();$('hint').disabled=true;$('hintText').textContent=q?(ja?'予防と二次事故防止を考えよう。':'Think about prevention and avoiding further harm.'):(lesson8Hints[e.id]||'ヒント：安全の確保と専門家への早期連絡を優先。');};}
function doctorCard(text){return `<div class="doctor"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgcng9IjIyIiBmaWxsPSIjMzU1NjRlIi8+PHBhdGggZD0iTTE1IDEwMFY4MnE0LTIwIDM1LTIwdDM1IDIwdjE4IiBmaWxsPSIjZjNmNGU5Ii8+PHBhdGggZD0ibTM5IDY5IDExIDEzIDExLTEzLTExIDMxeiIgZmlsbD0iIzcwY2ZhOSIvPjxjaXJjbGUgY3g9IjUwIiBjeT0iNDMiIHI9IjI1IiBmaWxsPSIjZTBhZDgzIi8+PHBhdGggZD0iTTI1IDQxUTE3IDggNDkgOXEzMiAwIDI2IDMybC05LTEzLTEyIDQtMTgtOXoiIGZpbGw9IiNlNWUzZDciLz48ZyBmaWxsPSJub25lIiBzdHJva2U9IiMyMzNhMzgiIHN0cm9rZS13aWR0aD0iMyI+PHJlY3QgeD0iMzAiIHk9IjM4IiB3aWR0aD0iMTciIGhlaWdodD0iMTMiIHJ4PSI1Ii8+PHJlY3QgeD0iNTMiIHk9IjM4IiB3aWR0aD0iMTciIGhlaWdodD0iMTMiIHJ4PSI1Ii8+PHBhdGggZD0iTTQ3IDQzaDZNNDMgNTdxNyA3IDE0IDBNMzAgNzV2MTFxMCAxMCA5IDEwIi8+PC9nPjxjaXJjbGUgY3g9IjM5IiBjeT0iOTYiIHI9IjQiIGZpbGw9IiMyMzNhMzgiLz48cGF0aCBkPSJNNjkgODB2MTJtLTYtNmgxMiIgc3Ryb2tlPSIjM2M5Yzc2IiBzdHJva2Utd2lkdGg9IjQiLz48L3N2Zz4K" alt="ドクドック博士"><div><b>ドクドック博士</b><p>${text}</p></div></div>`}
function docHint(e){if(lesson8Hints[e.id])return lesson8Hints[e.id];return ['snake','okSnake'].includes(e.src)?'動き回るのではなく、早く専門家の助けにつなぐ選択を探そう。':e.src==='sea'?'自分も危険に巻き込まれないことと、海の救助に連絡することを考えよう。':'症状が軽くても自己判断で放置しない選択を考えよう。'}
function doctorRescue(){if(!current||current.answered)return;const e=current.e,q=current.q,variant=current.variant;current.answered=true;S.hp=Math.max(S.hp,40);if(!S.observed.includes(e.id))S.observed.push(e.id);save();open('博士の救助支援（訓練）',doctorCard('助けを呼んだよ。医療へ引き継いで、安全拠点で復習しよう。')+`<p>${q?esc(textD12(q,'why')):e.why}</p>${link(q||e)}<p class="muted">救助は無料。今回は観察記録のみ。対応マスター・初回成功報酬は自分で正しい選択をしたときに獲得できます。HPはゲーム演出です。</p>`+btn('docReturn','安全拠点へ戻る','primary')+btn('docRetry','もう一度自分で挑戦'),'result',false);$('docReturn').onclick=()=>{S.x=5;S.z=5;window.resetDepth?.();save();close()};$('docRetry').onclick=()=>begin(e,false,variant);update()}
function doctor(){let e=near();if(e?.research){openAsiaStationD18(e);return}open('ドクドック博士の研究所',doctorCard('こんにちは！ 危険を避けて、観察しながら冒険しよう。')+modelPreview('doctor')+tile('探索のヒント',`<p>${e?esc(e.name)+'：'+esc(e.info):'地域を選んで観察を始めよう。'}</p>`)+tile('博士の救助について','<p>事故イベントでいつでも無料で救助を頼めます。自分で正しく対応したときにマスターを獲得します。</p>')+tile('補給パス × '+S.stock.docpass,`<p>博士からのゲーム内支援物資：ガイドとビーコンを各1つ獲得。</p><button id="docSupply" ${S.stock.docpass<=0?'disabled':''}>補給パスを使う</button>`)+tile('🧪 毒クイズラボ（全863問）',`<p>初級・中級・上級・博士級の4段階。3D観察と毒成分辞典つきの研究クイズで、毒の知識を確かめよう。</p><button id="docQuizLab">クイズラボをひらく</button><button id="docQuizDict">📖 毒成分辞典（50項目）</button>`));$('docSupply').onclick=()=>{if(S.stock.docpass<1)return;S.stock.docpass--;S.stock.guide++;S.stock.beacon++;save();doctor();update()};$('docQuizLab').onclick=()=>openQuizLab('lab',doctor);$('docQuizDict').onclick=()=>openQuizLab('dict',doctor)}
function coop(){open('PRO 協力サバイバル',doctorCard('仲間と協力して、安全な場所へたどり着こう！')+(!S.pro?'<p class="banner">PRO限定の予定機能です。設定でPRO体験を選択できます。</p>':'<p class="banner">通信機能は開発予定です。この版ではオンライン対戦・接続はできません。</p>')+tile('共同脱出（2〜4人予定）','<p>チームで救助・安全確認を行い、全員で脱出地点を目指す。</p>')+tile('制限時間サバイバル（2〜4人予定）','<p>互いに支援しながら制限時間まで生存。全員生還で成功。</p>')+tile('レスキュー協力','<p>知識・装備を共有し、倒れた仲間を専門の救助へ引き継ぐ。実際の応急手当は課金で制限しない。</p>'))}
function answer(i){if(!current||current.answered)return;current.answered=true;let e=current.e,q=current.q,variant=current.variant,ok=i===(q?q.correct:e.correct),fresh=ok&&!S.master.includes(e.id);AudioH.effect(ok?'correct':'wrong');if(ok){if(q){let done=S.scenarioDoneD12[e.id]||(S.scenarioDoneD12[e.id]=[]);if(!done.includes(variant))done.push(variant)}if(!S.observed.includes(e.id))S.observed.push(e.id);if(fresh){S.master.push(e.id);S.rp+=30;S.stock.beacon++;S.stock.guide++;if(S.master.length%3===0)S.stock.docpass++;}S.hp=Math.min(100,S.hp+15)}else{S.hp=Math.max(0,S.hp-(S.difficulty==='hard'?50:25));if(S.difficulty==='easy')S.hp=Math.max(1,S.hp)}save();let gameOver=S.hp===0;open(ok?'対応成功！':gameOver?'GAME OVER（訓練）':'対応を復習しよう',`<p class="${ok?'good':'bad'}">${ok?(fresh?'対応マスター獲得！ +30 RP・ビーコン1・ガイド1':'再訓練成功。報酬は初回のみ。'):(gameOver?'訓練上の生命力が0になりました。':'訓練上の生命力が低下しました。')}</p><p>${q?esc(textD12(q,'why')):e.why}</p>${q?`<p data-no-translate>${locale()==='ja'?'正解：':'Correct: '}${esc(textD12(q,'choices')[q.correct])}</p>`:''}${link(q||e)}<p class="muted">HPはゲーム上の演出で、現実の生存率や治療効果を示しません。</p>${ok&&S.stock.beacon>0&&(!q||q.label==='事故後'||q.label==='種類別判断')?btn('beacon','📡 ビーコンでゲーム内救助演出を追加（'+S.stock.beacon+'）'):''}${btn('continue',gameOver?'安全拠点から再開':'探索に戻る','primary')}${!ok&&!gameOver?btn('retry','無料で再訓練'):''}${ok&&questionsD12(e).length?btn('nextD12',locale()==='ja'?'別の問題に挑戦':'Try another scenario'):''}`,'result',false);if($('beacon'))$('beacon').onclick=()=>{if(S.stock.beacon<1)return;S.stock.beacon--;save();$('beacon').disabled=true;$('beacon').textContent='救助隊到着（ゲーム内）';const ride=document.createElement('div');ride.className='rescueRide';ride.innerHTML='<span>🚑</span><small>救助隊到着 → 医療機関へ引き継ぎ（訓練演出）</small>'; $('beacon').after(ride)};$('continue').onclick=()=>{if(gameOver){S.hp=100;S.x=5;S.z=5;save()}close()};if($('retry'))$('retry').onclick=()=>begin(e,current.self,variant);if($('nextD12'))$('nextD12').onclick=()=>begin(e,false,(variant+1)%questionsD12(e).length);update()}
function supply(){if(asiaZonesD18.has(S.zone)||boxDist()>1.6||S.usedBoxes.includes(S.zone))return;S.usedBoxes.push(S.zone);S.stock.guide++;S.stock.beacon++;if(bootZone(S.zone)&&!S.stock.boots)S.stock.boots=1;if(isSea(S.zone)&&!S.stock.suit)S.stock.suit=1;S.rp+=15;save();say('補給箱：ビーコン1・ガイド1・15 RP を獲得！');update()}
const asiaRegistryD17={"priorityCandidateSpecies":[],"plannedRegions":[]};
function asiaResearchD17(){if(releaseD18!=='development'||!S.pro)return;const ja=locale()==='ja',rows=asiaRegistryD17.priorityCandidateSpecies;open(ja?'アジア研究室（開発版）':'Asia research lab (development)',`<section data-no-translate><p class="muted">${ja?'研究用プレビュー。架空の探索フィールドを開放しました。分布・種同定・現地救急対応の監修まで救助訓練は開放しません。':'Fictional exploration fields are available. Rescue training remains locked pending distribution, taxonomy and local medical review.'}</p>${btn('cobraPreviewD17',ja?'キングコブラ類・3D観察':'King cobra group · 3D preview','primary')}${rows.map(r=>tile(esc(r.localName),`<p>${esc(r.scientificName)} · ${esc(r.jurisdictions.join(' / '))}</p><p>${ja?'監修待ち・観察地点のみ':'Review pending · observation station only'}</p>${r.distributionEvidence.map(u=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ja?'公的資料':'Official source'}</a>`).join(' ')}`)).join('')}${btn('asiaBackD17',ja?'地域選択に戻る':'Back to regions')}</section>`);$('cobraPreviewD17').onclick=()=>{open(ja?'キングコブラ類（参考モデル）':'King cobra group (reference model)',modelPreview('asia_kingcobra')+`<p data-no-translate>${ja?'生成モデル。種同定・分布の確認前の参考観察です。日本の収集記録・報酬には加算されません。':'Generated reference model; species and distribution review pending. No Japan collection credit or reward.'}</p>`+btn('asiaModelBackD17',ja?'戻る':'Back'));$('asiaModelBackD17').onclick=asiaResearchD17};$('asiaBackD17').onclick=travel}
function openAsiaStationD18(e){if(!canTravelD18(e.zone,S.pro)||releaseD18!=='development')return;const ja=locale()==='ja';open(ja?'毒生物研究地点':'Venomous wildlife research station',`<section data-no-translate><h3>${esc(ja?e.name:(e.nameEN||e.name))}</h3><p>${esc(e.scientificName)}</p><p>${esc(e.jurisdictions.join(' / '))}</p><p class="muted">${ja?'架空の研究地点。分布・種同定・現地医療監修前。収集・報酬・救助訓練はありません。':'Fictional research station. Distribution, taxonomy and clinical review pending. No collection, rewards or rescue training.'}</p>${e.habitat?`<p>${esc(ja?e.habitat:e.habitatEN)}</p>`:''}${e.model?modelPreview(e.model):''}${e.urls.map(u=>`<p><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${ja?'公的資料（確認候補）':'Official reference (review candidate)'}</a></p>`).join('')}${btn('asiaReturnD18',ja?'探索に戻る':'Back to exploration','primary')}</section>`);$('asiaReturnD18').onclick=close}
window.asiaStatusD18=()=>({build:releaseD18,fields:releaseD18==='development'?asiaZonesD18.size:0,stations:releaseD18==='development'?asiaStationsD18.length:0,travelEnabled:releaseD18==='development'&&S.pro,clinicalQuizEnabled:false,rewardsEnabled:false});
window.asiaStatusD17=()=>({candidates:asiaRegistryD17.priorityCandidateSpecies.length,travelEnabled:false,clinicalQuizEnabled:false,observationFields:releaseD18==='development'?asiaZonesD18.size:0});
function travel(){const descriptions={asia_east:'架空の里山。研究地点10か所（比較展示含む）。観察のみ。',asia_southeast:'架空の熱帯林。研究地点3か所（比較展示含む）。観察のみ。',asia_coast:'架空の海岸。毒生物の研究地点1か所。観察のみ。',forest:'亜熱帯の森林を探索。',mainland:'日本の山里を探索。',town:'街の毒生物・有毒植物・生活安全展示を観察。架空の配置です。',beach:'海岸の危険を学ぶ。',sea:'海中を移動して危険生物を観察。',australia:'草原・湿地をイメージした架空フィールド。研究所と救助拠点あり。',amazon:'熱帯雨林・河川をイメージした架空フィールド。研究所と救助拠点あり。',reef:'豪州のサンゴ礁をイメージした架空の海。遊泳・潜水に対応。'};open('世界地図 · 地域選択',Object.entries(zones).filter(([id])=>id!=='museum'&&canTravelD18(id,S.pro)).map(([id,z])=>{let locked=!canTravelD18(id,S.pro);return tile(z.icon+' '+z.name,`<p>${descriptions[id]}</p><p>${fieldEntriesD18(id).length} ${D27Z.has(id)?(locale()==='ja'?'観察・展示地点':'observation and exhibit sites'):asiaZonesD18.has(id)?(locale()==='ja'?'研究地点':'research stations'):(locale()==='ja'?'教材':'topics')}</p><button data-zone="${id}" ${id===S.zone||locked?'disabled':''}>${locked?'利用不可':id===S.zone?'探索中':'移動する'}</button>`)}).join('')+tile('海外探索の安全知識（無料）','<p>野生生物には触れず、現地の警告に従ってください。中毒・負傷時は安全を確保して現地の救急機関に相談してください。</p>'));if(S.pro&&releaseD18==='development'){const x=document.createElement('button');x.id='asiaResearchD17';x.textContent=locale()==='ja'?'アジア研究室（開発版）':'Asia research lab (development)';x.onclick=asiaResearchD17;$('modalBody').append(x)}document.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{let id=b.dataset.zone;if(!canTravelD18(id,S.pro))return;S.zone=id;window.resetDepth?.();S.x=5;S.z=5;contactSeen.clear();save();close();say('新しい探索エリアに到着！')})}
function bag(){open('装備・補給品',tile('📡 ビーコン × '+S.stock.beacon,'<p>正しい対応後の救助演出に使用。救急要請そのものは無料です。</p>')+tile('📗 ガイド × '+S.stock.guide,'<p>救助訓練のヒント。正解解説と再挑戦は常に無料。</p>')+tile('🥾 探検ブーツ / 🥽 マリンスーツ',`<p>ゲーム内限定の接触判定を軽減。実際の防護性能を示しません。</p><p>🥾 ${S.stock.boots?'所持':'未所持'} / 🥽 ${S.stock.suit?'所持':'未所持'}</p><button id="boots" ${!S.stock.boots&&S.rp<30?'disabled':''}>${S.stock.boots?(S.equipped.boots?'ブーツを外す':'ブーツ装着'):'30 RPでブーツ取得'}</button><button id="suit" ${!S.stock.suit&&S.rp<30?'disabled':''}>${S.stock.suit?(S.equipped.suit?'スーツを外す':'スーツ装着'):'30 RPでスーツ取得'}</button>`)+tile('研究ポイント交換',`<p>${S.rp} RP 所持。20 RP → ガイド1冊。</p><button id="exchange" ${S.rp<20?'disabled':''}>交換する</button>`));for(const k of ['boots','suit'])$(k).onclick=()=>{if(!S.stock[k]){if(S.rp<30)return;S.rp-=30;S.stock[k]=1;S.equipped[k]=true}else S.equipped[k]=!S.equipped[k];save();bag();update()};$('exchange').onclick=()=>{if(S.rp<20)return;S.rp-=20;S.stock.guide++;save();bag();update()}}
function nearestExhibit7(){return museumEntries().map((e,i)=>({...e,x:2+(i%4)*2.6,z:2+Math.floor(i/4)*2.15})).sort((a,b)=>dist(a)-dist(b))[0]}
function openSpecimen7(e,back){if(!e)return;open(e.icon+' '+e.name,modelPreview(e.id)+`<p>${esc(e.info)}</p>${(domesticTopicsD15.some(r=>r[0]===e.id)||topicsD16.some(r=>r[0]===e.id)||e.id==="puffer"||topicsD17.some(r=>r[0]===e.id))?`<p data-no-translate class="muted">${locale()==='ja'?'模式モデル：実物の識別に使用しないでください。':'Illustrative model only; not for identification.'}</p>`:''}${toxinCardD12(e)}${link(e)}${btn('specimenBack7',locale()==='ja'?'戻る':'Back','primary')}`);$('specimenBack7').onclick=()=>back==='book'?book():back==='museumList'?museum():close()}
let bookRegionD15='all';
function regionOfD15(e){return regionD12.has(e.zone)?'okinawa':e.zone==='mainland'?'japan':'world'}
function regionStatsD15(){return Object.fromEntries(['okinawa','japan','world'].map(k=>{let a=entries.filter(e=>regionOfD15(e)===k);return [k,{topics:a.length,questions:a.reduce((n,e)=>n+1+questionsD12(e).length,0),observed:a.filter(e=>S.observed.includes(e.id)).length,mastered:a.filter(e=>S.master.includes(e.id)).length}]}))}
window.regionStatsD15=regionStatsD15;
// D29: source links only until reviewed photographs are bundled locally.
const photoSourcesD29=Object.freeze({"habu":{"source":"https://commons.wikimedia.org/wiki/File:Protobothrops_flavoviridis_285176627.jpg","credit":"Simon Colenutt · CC BY 4.0","taxon":"Protobothrops flavoviridis","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","local":""},"lion":{"source":"https://commons.wikimedia.org/wiki/File:Pterois_volitans_485729175.jpg","credit":"Pierre Pericard · CC BY 4.0","taxon":"Pterois volitans","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","local":""},"octo":{"source":"https://commons.wikimedia.org/wiki/File:Greater_blue-ringed_octopus_(Hapalochlaena_lunulata).jpg","credit":"Rickard Zerpe · CC BY 2.0","taxon":"Hapalochlaena lunulata","licenseUrl":"https://creativecommons.org/licenses/by/2.0/","local":""},"jp_oleander":{"source":"https://commons.wikimedia.org/wiki/File:Oleandro_(Nerium_Oleander).jpg","credit":"PROPOLI87 · CC BY 4.0","taxon":"Nerium oleander","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","local":""},"physalia":{"source":"https://commons.wikimedia.org/wiki/File:Physalia_physalis%2C_SC%2C_BR_imported_from_iNaturalist_photo_618677344.jpg","credit":"André Ambrozio · CC BY 4.0","taxon":"Physalia physalis","licenseUrl":"https://creativecommons.org/licenses/by/4.0/","local":""}});
const photosD29C=(window.DokuPhotosD29C&&window.DokuPhotosD29C.photos)||{};
function photoCardD29(e){const p=window.DokuPhotoApprovedD29B?.[e.id]||photosD29C[e.id]||photoSourcesD29[e.id],ja=locale()==='ja';
 if(!p)return '<p class="muted">'+(ja?'実物写真は準備中です。':'Verified photograph pending.')+'</p>';
 const img=p.photo?'<img loading="lazy" decoding="async" src="'+esc(p.photo)+'" alt="'+esc(p.taxon)+'">':(p.local?'<img loading="lazy" decoding="async" src="'+esc(p.local)+'" alt="'+esc(p.taxon)+'">':'<p class="muted">'+(ja?'アプリ内写真は準備中です。':'Bundled photograph pending.')+'</p>');
 const qual=p.identification&&p.identification!=='species'?' · '+(ja?'同属・上位分類の参考写真':'genus/higher reference photo'):'';
 return '<figure class="photoD29">'+img+'<figcaption>'+esc(p.taxon)+qual+'<br>'+(ja?'写真だけで種を判定しないでください。':'Do not identify species from a photo alone.')+'<br><a class="source" href="'+esc(p.source)+'">'+(ja?'実物写真の出典':'Photograph source')+'</a> · '+esc(p.credit)+' · '+'<a class="source" href="'+esc(p.licenseUrl)+'">'+esc(p.license||'License')+'</a></figcaption></figure>'}
function photoGalleryD29(){/* D29-E: searchable, filterable photo field guide (wire-compatible name) */
 const ja=locale()==='ja',idx=guideIndexD29E();
 open((ja?'実物写真図鑑 ':'Photo guide ')+idx.length+(ja?'種':' photos'),`<section data-no-translate class="guideD29E"><p class="muted">${ja?'Wikimedia Commons と iNaturalist から、CC0・パブリックドメイン・CC BY（商用可）の写真だけを100点収録しています。撮影者・出典・ライセンスは各写真の下に表示します。写真だけで種を判定しないでください。':'100 photographs licensed CC0, public domain or CC BY from Wikimedia Commons and iNaturalist. Every entry shows its author, source and licence. Do not identify species from a photo alone.'}</p>
 <div class="guideSearchD29E"><label class="formrow"><span class="guideLabelD29E">${ja?'検索':'Search'}</span><input id="guideQ29E" type="search" autocomplete="off" enterkeyhint="search" placeholder="${ja?'和名・英名・学名・特徴・毒成分':'Japanese/English name, taxon, trait or toxin'}" value="${esc(guideFilterD29E.q)}"></label>
 <div class="guideFiltersD29E"><label><span class="guideLabelD29E">${ja?'分類':'Group'}</span><select id="guideCat29E">${guideCatsD29E.map(([v,t])=>`<option value="${v}" ${guideFilterD29E.cat===v?'selected':''}>${ja?t[0]:t[1]}</option>`).join('')}</select></label><label><span class="guideLabelD29E">${ja?'生息地':'Habitat'}</span><select id="guideHab29E">${guideHabsD29E.map(([v,t])=>`<option value="${v}" ${guideFilterD29E.hab===v?'selected':''}>${ja?t[0]:t[1]}</option>`).join('')}</select></label><label><span class="guideLabelD29E">${ja?'危険度':'Hazard'}</span><select id="guideRisk29E">${guideRisksD29E.map(([v,t])=>`<option value="${v}" ${guideFilterD29E.risk===v?'selected':''}>${ja?t[0]:t[1]}</option>`).join('')}</select></label></div>
 <div class="guideStatusD29E"><span id="guideCount29E" role="status" aria-live="polite"></span><button id="guideClear29E" type="button">${ja?'条件をクリア':'Clear filters'}</button></div></div>
 <div id="guideGrid29E" class="guideGridD29E"></div>${btn('guideBack14D29',ja?'図鑑へ戻る':'Back to field guide','primary')}</section>`);
 const refresh=()=>{
  const list=guideMatchD29E(guideIndexD29E());
  $('guideCount29E').textContent=(ja?'表示 ':'Showing ')+list.length+' / '+idx.length;
  $('guideGrid29E').innerHTML=list.map(it=>`<button type="button" class="guideCardD29E" data-guide-photo="${esc(it.id)}"><img loading="lazy" decoding="async" src="${esc(it.thumb||it.photo)}" alt="${esc(it.name)}"><span class="guideCardNameD29E">${esc(it.name)}</span><span class="guideCardTaxonD29E">${esc(it.taxon)}</span><span class="guideChipsD29E">${guideChipD29E('cat',it.cat)}${guideChipD29E('risk',it.risk)}</span></button>`).join('')||`<p class="muted">${ja?'条件に合う写真がありません。検索語を短くするか、条件をクリアしてください。':'No photo matches. Shorten the search or clear the filters.'}</p>`;
 };
 $('guideQ29E').oninput=e=>{guideFilterD29E.q=e.target.value;refresh()};
 $('guideCat29E').onchange=e=>{guideFilterD29E.cat=e.target.value;refresh()};
 $('guideHab29E').onchange=e=>{guideFilterD29E.hab=e.target.value;refresh()};
 $('guideRisk29E').onchange=e=>{guideFilterD29E.risk=e.target.value;refresh()};
 $('guideClear29E').onclick=()=>{guideFilterD29E.q='';guideFilterD29E.cat='all';guideFilterD29E.hab='all';guideFilterD29E.risk='all';$('guideQ29E').value='';$('guideCat29E').value='all';$('guideHab29E').value='all';$('guideRisk29E').value='all';refresh()};
 $('guideGrid29E').onclick=e=>{const b=e.target.closest('[data-guide-photo]');if(b)photoDetailD29E(b.dataset.guidePhoto)};
 $('guideBack14D29').onclick=book;
 refresh();
}
function photoDetailD29E(id){
 const ja=locale()==='ja',it=guideIndexD29E().find(x=>x.id===id);if(!it)return;
 const e=it.entry,seen=e&&S.observed.includes(e.id),tox=it.toxins;
 open(it.name,`<section data-no-translate class="guideDetailD29E"><img class="guidePhotoD29E" loading="lazy" decoding="async" src="${esc(it.photo)}" alt="${esc(it.name)}">
 <p class="tag">${esc(it.taxon)}${it.identification&&it.identification!=='species'?(ja?'（同属・上位分類の参考写真）':' (genus/higher reference photo)'):''}</p>
 <div class="guideChipsD29E">${guideChipD29E('cat',it.cat)}${guideChipD29E('risk',it.risk)}${guideChipD29E('hab',it.hab)}</div>
 <div class="tile"><h3>${ja?'くらしと特徴':'Traits and habitat'}</h3><p>${esc((ja?e?.info:e?.en)||(ja?it.habJa:it.habEn))}</p><p class="muted">${ja?'生息環境: ':'Habitat: '}${esc(e?.habitatD27?.label||(ja?it.habJa:it.habEn))}</p></div>
 ${tox.length?`<div class="tile"><h3>${ja?'毒・注意成分':'Toxin notes'}</h3>${tox.map(r=>`<p><b>${esc(ja?r[3]:r[4])}</b> · ${esc(ja?r[1]:r[2])}<br>${esc(ja?r[7]:r[8])}<br><span class="muted">${esc(ja?r[9]:r[10])}</span></p>`).join('')}<p class="muted">${ja?'症状から原因を診断するための情報ではありません。':'This does not diagnose a cause from symptoms.'}</p></div>`:`<div class="tile"><h3>${ja?'注意':'Caution'}</h3><p class="muted">${ja?'この写真の対象に登録された毒成分情報はありません。見た目だけで安全と判断しないでください。':'No toxin record is linked to this photo. Never assume something is safe from its appearance.'}</p></div>`}
 <p class="muted">${ja?'写真だけで種を判定しないでください。':'Do not identify species from a photo alone.'}</p>
 <p class="muted"><a class="source" href="${esc(it.source)}">${ja?'実物写真の出典':'Photograph source'}</a> · ${esc(it.credit)} · <a class="source" href="${esc(it.licenseUrl)}">${esc(it.license||'License')}</a></p>
 <div class="guideDetailButtonsD29E">${seen?`<button data-guide-model="${esc(it.id)}">${ja?'3Dで観察':'3D observation'}</button>`:''}${tox.length?`<button data-lex-topic14="${esc(it.id)}">${ja?'📚 関連する毒成分':'📚 Related toxins'}</button>`:''}<button id="guideBack29E" class="primary">${ja?'写真図鑑へ戻る':'Back to photo guide'}</button></div></section>`);
 $('guideBack29E').onclick=photoGalleryD29;
 const m=document.querySelector('[data-guide-model]');if(m)m.onclick=()=>{const entry=entries.find(x=>x.id===it.id);if(entry)openSpecimen7(entry,'book')};
}
const guideFilterD29E={q:'',cat:'all',hab:'all',risk:'all'};
const guideLabelsD29E={cat:{plant:['植物','Plants'],mushroom:['キノコ','Mushrooms'],snake:['ヘビ・爬虫類','Snakes & reptiles'],sea:['海の生き物・サンゴ','Sea life & coral'],insect:['虫・クモ・環形動物','Insects, spiders & worms'],chem:['化学物質・薬','Chemicals & medicines'],other:['その他','Other']},hab:{wood:['森・林・水辺','Forest & fresh water'],sea:['海・サンゴ礁','Sea & reef'],shore:['浜・潮だまり','Beach & tide pool'],town:['街・庭','Town & garden'],rock:['岩場','Rocky ground']},risk:{high:['高（神経・循環器など）','High (nerve/heart etc.)'],mid:['中（消化器・皮膚など）','Moderate (digestive/skin)'],low:['注意（毒情報なし）','Caution (no toxin record)']}};
const guideCatsD29E=[['all',['すべて','All']],...Object.entries(guideLabelsD29E.cat).map(([k,v])=>[k,v])];
const guideHabsD29E=[['all',['すべて','All']],...Object.entries(guideLabelsD29E.hab).map(([k,v])=>[k,v])];
const guideRisksD29E=[['all',['すべて','All']],...Object.entries(guideLabelsD29E.risk).map(([k,v])=>[k,v])];
const guideMetaD29E={asia_hornet_reference:['insect','wood','high'],asia_kingcobra:['snake','wood','high'],hk_bamboo:['snake','wood','high'],sg_spitting:['snake','town','high'],tw_cobra:['snake','wood','high'],tw_greenpit:['snake','wood','high'],tw_hundredpace:['snake','wood','high'],tw_krait:['snake','wood','high'],tw_pitviper:['snake','wood','high'],tw_russells:['snake','wood','high']};
function guideCatD29E(icon){return {'🌿':'plant','🌼':'plant','🌺':'plant','🌷':'plant','🥔':'plant','🥒':'plant','🍄':'mushroom','🐍':'snake','🐟':'sea','🪼':'sea','⭐':'sea','🐙':'sea','🟣':'sea','🐚':'sea','🪸':'sea','🦀':'sea','🐝':'insect','🕷':'insect','🪱':'insect','🧴':'chem','💊':'chem','🐸':'other'}[icon]||'other'}
function guideHabMapD29E(h){return {forest:'wood',grass:'wood',deadwood:'wood',riverbank:'wood',wetland:'wood',reef:'sea',reef_garden:'sea',shallow_water:'sea',sandy_bottom:'sea',sand:'shore',dune:'shore',rock_pool:'shore',garden:'town',street:'town',rock:'rock'}[h]||'rock'}
function guideIndexD29E(){
 if(guideIndexD29E.cache)return guideIndexD29E.cache;
 const riskCats=new Set(['神経','循環器','細胞・臓器','全身']),out=[];
 for(const [id,p] of Object.entries(photosD29C)){
  const e=entries.find(x=>x.id===id)||null,tox=toxinLexD14.filter(r=>r[6].includes(id)),meta=guideMetaD29E[id]||null;
  const cat=meta?meta[0]:e?guideCatD29E(e.icon):'other';
  const hab=meta?meta[1]:(e?.habitatD27?.habitats||[]).map(guideHabMapD29E)[0]||'rock';
  const risk=meta?meta[2]:tox.length?(tox.some(r=>riskCats.has(r[1]))||cat==='snake'?'high':'mid'):'low';
  const habJa=(e?.habitatD27?.habitats||[]).map(h=>({forest:'森',grass:'草むら',deadwood:'枯れ木',riverbank:'水辺',wetland:'湿地',reef:'サンゴ礁',reef_garden:'サンゴの庭',shallow_water:'浅瀬',sandy_bottom:'砂底',sand:'砂浜',dune:'砂丘',rock_pool:'潮だまり',garden:'庭・街路',street:'街路',rock:'岩場'}[h]||h)).join('・');
  const hay=[p.name,p.taxon,e?.en,e?.info,e?.scene,...tox.flatMap(r=>[r[3],r[4],r[5],r[7],r[9],r[6].join(' ')]),habJa].filter(Boolean).join(' ').normalize('NFKC').toLowerCase();
  out.push({...p,id,entry:e,toxins:tox,cat,hab,risk,habJa,habEn:guideLabelsD29E.hab[hab]?.[1]||hab,hay});
 }
 const jaName=n=>/[\u3040-\u30ff\u4e00-\u9faf]/.test(String(n||''))?0:1;
 out.sort((a,b)=>jaName(a.name)-jaName(b.name)||String(a.name||'').localeCompare(String(b.name||''),'ja'));
 guideIndexD29E.cache=out;return out;
}
function guideMatchD29E(list){
 const f=guideFilterD29E,term=f.q.trim().normalize('NFKC').toLowerCase();
 const hit=list.filter(it=>(f.cat==='all'||it.cat===f.cat)&&(f.hab==='all'||it.hab===f.hab)&&(f.risk==='all'||it.risk===f.risk)&&(!term||it.hay.includes(term)));
 if(!term)return hit;
 /* Name matches first, then taxon, then traits and toxin text. */
 const score=it=>{const n=String(it.name||'').normalize('NFKC').toLowerCase(),t=String(it.taxon||'').toLowerCase();
  return n===term?0:n.startsWith(term)?1:n.includes(term)?2:t.includes(term)?3:it.toxins.some(r=>String(r[3]+r[4]).toLowerCase().includes(term))?4:5};
 return hit.sort((a,b)=>score(a)-score(b)||String(a.name||'').localeCompare(String(b.name||''),'ja'));
}
function guideChipD29E(kind,key){
 const t=guideLabelsD29E[kind]?.[key],ja=locale()==='ja';
 if(!t)return '';
 const cls=kind==='risk'?(key==='high'?'bad':key==='mid'?'danger':'muted'):'tag';
 return `<span class="${cls} guideChipD29E">${esc(ja?t[0]:t[1])}</span>`;
}
function book(){let ja=locale()==='ja',stats=regionStatsD15();const choices=[['all',ja?'すべて':'All'],['okinawa',ja?'沖縄':'Okinawa'],['japan',ja?'日本本土':'Japan mainland'],...(releaseD18==='development'?[['world',ja?'海外開発版':'Overseas preview']]:[])];open('毒・危険対象図鑑 '+activeCountD12(S.observed)+'/'+entries.length,`<div data-no-translate><div class="booklab">${btn('lexOpen14',locale()==='ja'?'📚 毒成分・作用辞典':'📚 Toxin dictionary','primary')}${btn('quizLabOpen',locale()==='ja'?'🧪 毒クイズラボ（863問・4段階・3D観察）':'🧪 Quiz lab (863 questions, 4 levels, 3D)')}${btn('quizDictOpen',locale()==='ja'?'📖 毒成分辞典（50項目）':'📖 Toxin dictionary (50 items)')}${btn('photoGuideD29',locale()==='ja'?'📷 実物写真図鑑（'+(window.DokuPhotosD29C?DokuPhotosD29C.count:0)+'種）':'📷 Photo guide ('+(window.DokuPhotosD29C?DokuPhotosD29C.count:0)+')')}</div><label>${ja?'地域':'Region'} <select id="bookRegionD15">${choices.map(([v,t])=>`<option value="${v}" ${bookRegionD15===v?'selected':''}>${t}</option>`).join('')}</select></label><label>${ja?'図鑑内検索（観察済みの名称）':'Search observed names'} <input id="guideSearchD18" type="search" autocomplete="off"></label><p id="regionStatsD15" class="muted">${choices.slice(1).map(([v,t])=>`${t}: ${stats[v].observed}/${stats[v].topics} · ${stats[v].questions} ${ja?'問':'questions'}`).join(' / ')}</p></div>`+entries.filter(e=>bookRegionD15==='all'||regionOfD15(e)===bookRegionD15).map(e=>{let seen=S.observed.includes(e.id), mastered=S.master.includes(e.id);return tile(seen?e.icon+' '+e.name:'🔒 未発見',seen?`<p class="${mastered?'good':'muted'}">${mastered?'対応マスター':'観察済み'}</p><p>${e.info}</p>${link(e)}${photoCardD29(e)}<button data-train="${e.id}">救助訓練を復習</button>`:'<p>地域を探索して観察しよう。</p>')}).join(''));$('lexOpen14').onclick=()=>toxinLexiconD14();$('quizLabOpen').onclick=()=>openQuizLab('lab',book);$('quizDictOpen').onclick=()=>openQuizLab('dict',book);$('photoGuideD29').onclick=()=>photoGalleryD29();$('guideSearchD18').oninput=()=>{const q=$('guideSearchD18').value.trim().toLocaleLowerCase();for(const tile of $('modalBody').querySelectorAll('.tile'))tile.hidden=!!q&&!tile.textContent.toLocaleLowerCase().includes(q)};$('bookRegionD15').onchange=()=>{bookRegionD15=$('bookRegionD15').value;book()};document.querySelectorAll('[data-specimen7]').forEach(b=>b.onclick=()=>openSpecimen7(entries.find(e=>e.id===b.dataset.specimen7),'book'));document.querySelectorAll('[data-train]').forEach(b=>b.onclick=()=>begin(entries.find(e=>e.id===b.dataset.train)))}
let exhibitPage=0;function museumEntries(){return entries.filter(e=>S.master.includes(e.id)).slice(exhibitPage*16,exhibitPage*16+16)}
function museum(){open('DOKU DOC MUSEUM · 仮想展示',`<p class="muted">対応をマスターした対象が展示されます。3D展示室は試作モデルです。</p><div class="grid">${entries.map(e=>tile(S.master.includes(e.id)?e.icon+' '+e.name:'🔒 未獲得',`<p>${S.master.includes(e.id)?'対応マスター':'救助訓練で解放'}</p>${S.master.includes(e.id)?`<button data-exhibit7="${e.id}">${locale()==='ja'?'🔍 3D観察':'🔍 3D observation'}</button>`:''}`)).join('')}</div><label>展示ページ <select id="exhibitPage">${Array.from({length:Math.max(1,Math.ceil(activeCountD12(S.master)/16))},(_,i)=>`<option value="${i}" ${i===exhibitPage?'selected':''}>${i+1}</option>`).join('')}</select></label>${btn('enterMuseum','3D展示室へ入る','primary')}`);document.querySelectorAll('[data-exhibit7]').forEach(b=>b.onclick=()=>openSpecimen7(entries.find(e=>e.id===b.dataset.exhibit7),'museumList'));$('enterMuseum').onclick=()=>{exhibitPage=Number($('exhibitPage').value);S.zone='museum';S.x=5;S.z=5;save();close();say('展示室へようこそ。地域ボタンから探索へ戻れます。')}}
function settings(){open('設定・アバター',`<label class="formrow">名前<input id="name" maxlength="16" value="${esc(S.avatar.name)}"></label><label class="formrow">衣装色<select id="color">${[['#e8ae5d','サファリ'],['#46a7a2','マリン'],['#c37d9b','ローズ'],['#8b9ad3','ブルー']].map(([v,n])=>`<option value="${v}" ${S.avatar.color===v?'selected':''}>${n}</option>`).join('')}</select></label><label class="formrow">肌色<select id="skin">${[['#dbad86','ライト'],['#a96f4f','ミディアム'],['#70452f','ディープ']].map(([v,n])=>`<option value="${v}" ${S.avatar.skin===v?'selected':''}>${n}</option>`).join('')}</select></label><label class="formrow">帽子色<select id="hat">${[['#686b49','カーキ'],['#354b69','ネイビー'],['#9b5252','赤']].map(([v,n])=>`<option value="${v}" ${S.avatar.hat===v?'selected':''}>${n}</option>`).join('')}</select></label><label class="formrow">難易度<select id="diff"><option value="easy" ${S.difficulty==='easy'?'selected':''}>初級・死亡なし</option><option value="normal" ${S.difficulty==='normal'?'selected':''}>中級</option>${S.pro||S.difficulty==='hard'?`<option value="hard" ${S.difficulty==='hard'?'selected':''}>上級</option>`:''}</select></label><label class="formrow">描画品質<select id="quality">${[['auto','自動・標準'],['low','軽量'],['high','高品質']].map(([v,n])=>`<option value="${v}" ${S.quality===v?'selected':''}>${n}</option>`).join('')}</select></label><p class="muted">描画負荷の調整。実機の性能は未確認です。</p><label class="formrow">${locale()==='ja'?'環境音（自然録音＋合成音）':'Ambient sound (recorded / synthetic)'}<select id="ambientF"><option value="off" ${!S.ambientF?'selected':''}>OFF</option><option value="on" ${S.ambientF?'selected':''}>ON</option></select></label><label class="formrow">${locale()==='ja'?'環境音量':'Ambient volume'}<input id="ambientVolumeF" type="range" min="0" max="100" value="${Math.round(AmbientF.volume()*100)}"></label><label class="formrow">${locale()==='ja'?'効果音（足音・発見・クイズ）':'Effects (steps, discoveries, quizzes)'}<select id="effectsH"><option value="off" ${!S.effectsH?'selected':''}>OFF</option><option value="on" ${S.effectsH?'selected':''}>ON</option></select></label><label class="formrow">${locale()==='ja'?'効果音量':'Effects volume'}<input id="effectsVolumeH" type="range" min="0" max="100" value="${Math.round(AudioH.fxVolume()*100)}"></label><label class="formrow">${locale()==='ja'?'地域別BGM':'Regional music'}<select id="musicI"><option value="off" ${!S.musicI?'selected':''}>OFF</option><option value="on" ${S.musicI?'selected':''}>ON</option></select></label><label class="formrow">${locale()==='ja'?'BGM音量':'Music volume'}<input id="musicVolumeI" type="range" min="0" max="100" value="${Math.round(AudioH.musicVolume()*100)}"></label><p class="muted">保存：${storageOK?(window.webkit?.messageHandlers?.dokuSave?'端末内（iOS）':'ブラウザ内'):'利用不可'}</p><button id="soundTestD29" type="button">${locale()==='ja'?'効果音テスト':'Test sound'}</button><p id="soundStateD29" aria-live="polite" class="muted"></p><p id="settingsError" class="danger"></p>${btn('apply','保存して戻る','primary')}${btn('reset','進捗を初期化')}<hr><p class="muted">TestFlight diagnostics / 実機検証（30秒・同じ地域と画質で測定）</p><button id="perfStart9">Start 30s test / 測定開始</button><pre id="perfView9" style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px"></pre>`);$('perfView9').textContent=JSON.stringify(window.performanceReport9?.()||{},null,2);$('perfStart9').onclick=()=>{close();window.startPerformance9?.()};$('soundTestD29').onclick=async()=>{const n=$('soundStateD29');if(!S.effectsH){n.textContent=locale()==='ja'?'効果音をONにして保存してください。':'Enable and save effects first.';return}await AudioH.unlock();const ok=AudioH.effect('observe');n.textContent=(ok?'Audio started: ':'Audio not started: ')+AudioH.status().context};$('apply').onclick=()=>{let p=S.pro,d=$('diff').value;if(d==='hard'&&!p&&S.difficulty!=='hard')d='normal';S.difficulty=d;S.quality=$('quality').value;S.musicI=$('musicI').value==='on';S.musicVolumeI=Number($('musicVolumeI').value)/100;S.effectsH=$('effectsH').value==='on';S.effectsVolumeH=Number($('effectsVolumeH').value)/100;S.ambientF=$('ambientF').value==='on';S.ambientVolumeF=Number($('ambientVolumeF').value)/100;if(S.ambientF||S.effectsH||S.musicI){AmbientF.unlock();AmbientF.tick();}else AmbientF.halt();if(!canTravelD18(S.zone,p)){S.zone='forest';S.x=5;S.z=5;window.resetDepth?.();contactSeen.clear();}S.avatar={name:$('name').value.trim()||'探検家',color:$('color').value,skin:$('skin').value,hat:$('hat').value};save();close()};$('reset').onclick=()=>{open('進捗初期化','<p>図鑑・ポイント・装備・アバターが初期化されます。</p>'+btn('confirmReset','初期化する')+btn('cancelReset','取り消す','primary'));$('confirmReset').onclick=()=>{S={...initial(),locale:locale()};save();close()};$('cancelReset').onclick=settings}}
let quizLabPromise=null;function loadQuizLab(){return quizLabPromise||(quizLabPromise=new Promise((res,rej)=>{const s=document.createElement('script');s.src='quiz-lab/lab.js';s.onload=()=>res(window.DokuQuizLab);s.onerror=()=>{quizLabPromise=null;rej(new Error('quiz-lab/lab.js'))};document.head.append(s)}))}function openQuizLab(mode,back){const b1=$('quizLabBtn'),b2=$('quizDictBtn');if(b1)b1.disabled=true;if(b2)b2.disabled=true;loadQuizLab().then(lab=>lab.open(mode,{back:back,open:open,close:close})).catch(()=>{open('読み込みエラー','<p class="note bad">クイズラボのデータ（quiz-lab/）を読み込めませんでした。端末内のデータです。アプリを再起動してお試しください。</p>'+btn('labErrBack','閉じる','primary'));$('labErrBack').onclick=close}).finally(()=>{if(b1)b1.disabled=false;if(b2)b2.disabled=false})}
$('doctor').onclick=doctor;$('coop').onclick=coop;$('observe').onclick=observe;$('interact').onclick=startTraining;$('supply').onclick=supply;$('travel').onclick=travel;$('bag').onclick=bag;$('book').onclick=book;$('museum').onclick=museum;$('settings').onclick=settings;$('close').onclick=close;$('language').onclick=languages;$('quizLabBtn').onclick=()=>openQuizLab('lab');$('quizDictBtn').onclick=()=>openQuizLab('dict');new MutationObserver(()=>localizeModal()).observe($('modalBody'),{childList:true,subtree:true,characterData:true});localizeStatic();
const km={ArrowUp:'up',w:'up',ArrowLeft:'left',a:'left',ArrowDown:'down',s:'down',ArrowRight:'right',d:'right'};
const stick=$('stick'),knob=$('stickKnob'),heldKeys=new Set(),stickDirs=new Set();let stickPointer=null,stickVectorD12=[0,0];
function refreshInput(){move.clear();for(const k of heldKeys)move.add(k);for(const k of stickDirs)move.add(k)}
function releaseStick(){const p=stickPointer;stickPointer=null;stickVectorD12=[0,0];stickDirs.clear();knob.style.transform='translate(-50%,-50%)';if(p!==null&&stick.hasPointerCapture(p))stick.releasePointerCapture(p);refreshInput()}
function clearInput(){heldKeys.clear();releaseStick();move.clear();window.cancelCameraDrag?.()}
function setQuickMenu(show){$('quickMenu').hidden=!show;$('menuToggle').setAttribute('aria-expanded',String(show));if(show)clearInput()}
$('menuToggle').onclick=()=>setQuickMenu($('quickMenu').hidden);
function stickUpdate(e){const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,mag=Math.hypot(x,y),limit=r.width*.27,ratio=mag?Math.min(1,limit/mag):0;knob.style.transform=`translate(calc(-50% + ${x*ratio}px),calc(-50% + ${y*ratio}px))`;stickDirs.clear();const strength=Math.max(0,Math.min(1,(mag-r.width*.095)/(limit-r.width*.095)));stickVectorD12=mag?[x/mag*strength,y/mag*strength]:[0,0];if(mag>r.width*.095){const a=Math.atan2(y,x);const sector=(Math.round(a/(Math.PI/4))+8)%8;for(const d of [['right'],['right','down'],['down'],['left','down'],['left'],['left','up'],['up'],['right','up']][sector])stickDirs.add(d)}refreshInput()}
stick.addEventListener('pointerdown',e=>{if(busy||!$('quickMenu').hidden||stickPointer!==null||e.button!==0)return;e.preventDefault();stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);stickUpdate(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)stickUpdate(e)});for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,e=>{if(e.pointerId===stickPointer)releaseStick()});
window.addEventListener('keydown',e=>{if(!busy&&$('quickMenu').hidden&&km[e.key]){e.preventDefault();heldKeys.add(km[e.key]);refreshInput()}});window.addEventListener('keyup',e=>{if(km[e.key]){heldKeys.delete(km[e.key]);refreshInput()}});window.addEventListener('blur',clearInput);

// Lightweight isometric projection: actual x,y,z world positions projected into Canvas2D, no external assets.
let cw=0,ch=0,scale=1,ox=0,oy=0;function resize(){let r=W.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);cw=r.width;ch=r.height;W.width=Math.round(cw*d);W.height=Math.round(ch*d);ctx.setTransform(d,0,0,d,0,0);M.width=144;M.height=144;mc.setTransform(2,0,0,2,0,0);scale=Math.min(cw/34,ch/19);ox=cw/2;oy=ch*.63}window.addEventListener('resize',()=>{clearInput();resize()});if(window.ResizeObserver)new ResizeObserver(resize).observe(W);resize();
function proj(x,y,z){return [ox+((x-S.x)-(z-S.z))*scale,oy+((x-S.x)+(z-S.z))*scale*.48-y*scale]}
function poly(pts,c){ctx.fillStyle=c;ctx.beginPath();pts.forEach((p,i)=>{let [x,y]=proj(...p);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fill()}
function box(x,z,w,h,d,top,side,front,y=0){poly([[x+w,y,z],[x+w,y+h,z],[x+w,y+h,z+d],[x+w,y,z+d]],side);poly([[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]],front);poly([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],top)}
function circle(x,y,z,r,c){let [a,b]=proj(x,y,z);ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,r*scale,r*scale*.8,0,0,Math.PI*2);ctx.fill()}
function emoji(x,y,z,t,size=1){let [a,b]=proj(x,y,z);ctx.font=`${Math.max(14,scale*size)}px system-ui, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,a,b)}
const trees=[[1,1],[2,6],[1,9],[4,1],[9,1],[10,4],[10,10],[5,10],[7,9],[3,9],[10,7],[1,4]];
const rockTexture014B=new Image();rockTexture014B.src="assets/no014b/rock_01_diff_1k.jpg";let rockPattern014B=null;rockTexture014B.onload=()=>{rockPattern014B=ctx.createPattern(rockTexture014B,"repeat")};function draw(){if(!window.is3DActive?.())draw2D();drawMap()}function draw2D(){let Z=zones[S.zone];ctx.fillStyle=Z.sky;ctx.fillRect(0,0,cw,ch);if(S.zone==='museum'){poly([[0,0,12],[12,0,12],[12,-.8,12],[0,-.8,12]],Z.edge);poly([[12,0,0],[12,0,12],[12,-.8,12],[12,-.8,0]],Z.edge)}for(let x=Math.max(0,Math.floor(S.x)-12);x<Math.min(fieldSizeD26(S.zone),Math.ceil(S.x)+13);x++)for(let z=Math.max(0,Math.floor(S.z)-12);z<Math.min(fieldSizeD26(S.zone),Math.ceil(S.z)+13);z++){let path=Land.path(S.zone,x+.5,z+.5),w27=water27C(S.zone,x+.5,z+.5);poly([[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]],w27?(w27.kind==='pond'||w27.kind==='stream'?'#3f7d7a':'#4b93a4'):path?(S.zone==='town'?'#747f7b':'#b7a17b'):(x+z)%2?Z.alt:Z.ground)}let objs=[];for(const o of Land.visible(S.zone,S.x,S.z,18)){const {x,z,w,d,h,kind}=o;objs.push({x,z,draw:()=>{if(kind==='log'){const a=o.a||0,L=(o.len||2.4)*.5;box(x-Math.cos(a)*L,z-Math.sin(a)*L,.30,.26,.30,'#6b5133','#4b3a24','#6b5133');box(x+Math.cos(a)*L,z+Math.sin(a)*L,.30,.26,.30,'#6b5133','#4b3a24','#6b5133');return}if(kind==='mrock'||kind==='stump'){box(x-w/2,z-d/2,w,h,d,kind==='mrock'?'#7e8a7c':'#6d5638','#4a5648','#8d9a8a');return}if(['house','lab','clinic'].includes(kind)){box(x-w/2,z-d/2,w,h,d,'#b76646','#adad98','#e8d1ac');box(x-w/2-.1,z-d/2-.1,w+.2,.15,d+.2,'#a7503d','#78432f','#c67758',h);if(kind!=='house')emoji(x,h+.3,z,kind==='clinic'?'✚':'🧪',.6)}else if(kind==='rock'){box(x-w/2,z-d/2,w,h,d,rockPattern014B||'#a2a49a',rockPattern014B||'#707e75',rockPattern014B||'#8d9b90')}else{box(x-.12,z-.12,.24,h,.24,'#876844','#62462f','#785638');circle(x,h+.2,z,.65,kind==='pine'?'#356648':'#39764b');circle(x-.2,h+.4,z,.52,'#549450')}}})}if(isSea(S.zone))for(const [x,z] of trees)objs.push({x,z,draw:()=>emoji(x,.2,z,(x+z)%2?'🪸':'🪨',.9)});if(S.zone==='museum')museumEntries().forEach((e,i)=>{let x=1.2+(i%6)*1.85,z=1.2+Math.floor(i/6)*2.05;objs.push({x,z,draw:()=>{box(x-.5,z-.5,1,.6,1,'#b4cabf','#637c77','#91aaa1');emoji(x,.9,z,e.icon,1)}})});for(let e of fieldEntriesD18(S.zone)){objs.push({x:e.x,z:e.z,draw:()=>{circle(e.x,.02,e.z,.45,'#173c3b65');emoji(e.x,.35,e.z,e.icon,1.15);let [x,y]=proj(e.x,1.25,e.z);ctx.fillStyle=S.master.includes(e.id)?'#b9ed75':'#fff1a6';ctx.beginPath();ctx.arc(x,y,4,0,7);ctx.fill();if(dist(e)<2){ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillStyle='#0e272a';ctx.fillRect(x-43,y-18,86,13);ctx.fillStyle='#fff';ctx.fillText(e.name.length>11?e.name.slice(0,10)+'…':e.name,x,y-11)}}})}for(const p of districtList26(S.zone))if(p.kind==='supply'&&Math.hypot(p.x-S.x,p.z-S.z)<20)objs.push({x:p.x,z:p.z,draw:()=>{box(p.x-.35,p.z-.35,.7,.48,.7,'#f0cf80','#a26b36','#c58c46');emoji(p.x,.75,p.z,'✚',.7)}});
let [sx,sz]=Z.supply;if(S.zone!=='museum'&&!S.usedBoxes.includes(S.zone))objs.push({x:sx,z:sz,draw:()=>{box(sx-.35,sz-.35,.7,.48,.7,'#f0cf80','#a26b36','#c58c46');emoji(sx,.75,sz,'✚',.7)}});objs.push({x:S.x,z:S.z,draw:()=>{let x=S.x,z=S.z;const [tpx,tpy]=proj(x,0,z),hs=humanScaleD26(S.zone);ctx.save();ctx.translate(tpx,tpy);ctx.scale(hs,hs);ctx.translate(-tpx,-tpy);circle(x,.02,z,.42,'#10252b60');if(isSea(S.zone)){box(x-.24,z-.24,.48,.25,.48,S.avatar.color,'#30495b','#39586a',.15);circle(x,.47,z,.2,'#d9a37f');emoji(x,1,z,'▼',.6)}else{box(x-.23,z-.19,.16,.43,.3,'#3e5260','#243a43','#314956');box(x+.07,z-.19,.16,.43,.3,'#3e5260','#243a43','#314956');box(x-.26,z-.21,.52,.47,.43,S.avatar.color,'#8a6d4b','#b28c5a',.43);box(x-.18,z+.20,.36,.35,.12,'#53675a','#34483b','#465b4c',.47);circle(x,1.05,z,.25,'#d5a17b');box(x-.31,z-.27,.62,.10,.54,'#6a7550','#4b583d','#5c6948',1.18);emoji(x,1.58,z,'▼',.6)}ctx.restore()}});objs.sort((a,b)=>a.x+a.z-b.x-b.z);objs.forEach(o=>o.draw());}function drawMap(){let Z=zones[S.zone],[sx,sz]=Z.supply,extent=S.zone==='museum'?12:36,ox=Math.max(0,Math.min(fieldSizeD26(S.zone)-extent,S.x-extent/2)),oz=Math.max(0,Math.min(fieldSizeD26(S.zone)-extent,S.z-extent/2)),scale=62/extent;const px=x=>5+(x-ox)*scale,pz=z=>5+(z-oz)*scale,visible=(x,z)=>x>=ox&&x<=ox+extent&&z>=oz&&z<=oz+extent;mc.fillStyle='#102323';mc.fillRect(0,0,72,72);mc.fillStyle=Z.ground;mc.fillRect(5,5,62,62);for(let x=ox;x<ox+extent;x+=2)for(let z=oz;z<oz+extent;z+=2){const w27=water27C(S.zone,x,z);if(w27){mc.fillStyle=w27.kind==='pond'||w27.kind==='stream'?'#3f7d7a':'#3f8090';mc.fillRect(px(x)-1,pz(z)-1,3,3)}}mc.save();mc.beginPath();mc.rect(5,5,62,62);mc.clip();for(const o of Land.visible(S.zone,S.x,S.z,42)){mc.fillStyle=['house','lab','clinic'].includes(o.kind)?'#cc9c73':'#365b42';mc.fillRect(px(o.x-o.w/2),pz(o.z-o.d/2),Math.max(2,o.w*scale),Math.max(2,o.d*scale))}for(let e of fieldEntriesD18(S.zone).filter(e=>visible(e.x,e.z))){mc.fillStyle=S.master.includes(e.id)?'#b9ed75':e.habitatD27?.mode==='exhibit'?'#8fd0e8':S.observed.includes(e.id)?'#b2cbc3':'#ffe496';mc.fillRect(px(e.x)-2,pz(e.z)-2,4,4)}for(const p of districtList26(S.zone))if(visible(p.x,p.z)){mc.fillStyle=p.kind==='lab'?'#8fd0e8':p.kind==='clinic'?'#ff9d9d':p.kind==='supply'?'#e8d79a':'#9fd7c7';mc.fillRect(px(p.x)-2,pz(p.z)-2,4,4)}
 if(!S.usedBoxes.includes(S.zone)&&visible(sx,sz)){mc.fillStyle='#eac47c';mc.fillRect(px(sx)-2,pz(sz)-2,4,4)}mc.fillStyle='#fff';mc.beginPath();mc.arc(px(S.x),pz(S.z),3,0,7);mc.fill();mc.restore();mc.fillStyle='#fff';mc.font='8px sans-serif';mc.fillText(Math.round(S.x)+','+Math.round(S.z),7,70)}

const anchors=new Map(entries.map(e=>[e.id,[e.x,e.z]]));let lastWild=0;function wildlife(t){if(busy||t-lastWild<100)return;lastWild=t;for(const e of zoneEntriesD26(S.zone)){if(e.sightingD28||e.id==='habu'||e.habitatD27?.mode==='exhibit')continue;if(lesson8Behavior[e.id]){const [x,z]=anchors.get(e.id);if(lesson8Behavior[e.id]==='regional-roam'&&Math.hypot(x-S.x,z-S.z)>2.3){const a=t*.00038+x;const nx=x+Math.sin(a)*.20,nz=z+Math.cos(a)*.20;if(!Land.hit(e.zone,nx,nz)){e.x=nx;e.z=nz}}if(lesson8Behavior[e.id]==='creep'&&Math.hypot(x-S.x,z-S.z)>2.3){const a=Ocean.status().clock*.25;const nx=x+Math.sin(a)*.12,nz=z+Math.cos(a)*.12;if(!Ocean.hit(nx,nz,0)){e.x=nx;e.z=nz}}continue;}if(!['🐍','🐟','🪼','🐙'].includes(e.icon))continue;const [x,z]=anchors.get(e.id);if(Math.hypot(x-S.x,z-S.z)<2.3)continue;const a=isSea(S.zone)?Ocean.status().clock*.55+x:t*.00045+x;let r=isSea(S.zone)?(e.icon==='🪼'?.45:e.icon==='🐙'?.18:.52):.26;const nx=x+Math.sin(a)*r,nz=z+Math.cos(a)*r;if(isSea(S.zone)?!Ocean.hit(nx,nz,0):!Land.hit(e.zone,nx,nz)){e.x=nx;e.z=nz}}}
let lastSave=0,lastOceanZone=false,lastHUD=-Infinity,last2D=-Infinity;function loop(t){wildlife(t);advanceWildlifeD28D(t);let dt=Math.min(.05,(t-last)/1000);last=t;if(!isSea(S.zone)&&lastOceanZone){Ocean.reset();lastOceanZone=false}if(isSea(S.zone))lastOceanZone=true;if(!busy&&$('quickMenu').hidden&&(move.size||isSea(S.zone))){let dx=0,dz=0;if(move.has('up')){dx--;dz--}if(move.has('down')){dx++;dz++}if(move.has('left')){dx--;dz++}if(move.has('right')){dx++;dz--}if(stickPointer!==null&&!heldKeys.size){let [a,b]=stickVectorD12;dx=(a+b)/Math.SQRT2;dz=(b-a)/Math.SQRT2}if(window.is3DActive?.()){let a=window.getCameraYaw()-Math.PI/4,c=Math.cos(a),q=Math.sin(a);[dx,dz]=[dx*c+dz*q,-dx*q+dz*c]}let len=Math.hypot(dx,dz)||1;if(isSea(S.zone)){const p=Ocean.step(dt,S.x,S.z,dx,dz);S.x=p.x;S.z=p.z}else{const p=Land.step(S.zone,S.x,S.z,dx,dz,dt);S.x=p.x;S.z=p.z;}if(t-lastSave>500){save();lastSave=t}const e=isSea(S.zone)?selfEntriesForD26(S.zone).slice().sort((a,b)=>Ocean.hazardDistance(a,S.x,S.z)-Ocean.hazardDistance(b,S.x,S.z))[0]:near();if(e&&e.habitatD27?.mode!=='exhibit'&&selfScenes[e.id]&&(isSea(S.zone)?Ocean.hazardDistance(e,S.x,S.z):dist(e))<((isSea(S.zone)&&S.equipped.suit||bootZone(S.zone)&&S.equipped.boots)?.19:.36)&&!contactSeen.has(e.id)){contactSeen.add(e.id);begin(e,true)}}if(!window.is3DActive?.()&&t-last2D>=1000/30){draw2D();last2D=t}AudioH.movement(t);if(t-lastHUD>=100){drawMap();discoveryD28D();update();lastHUD=t}if(window.render3D)window.render3D(t);requestAnimationFrame(loop)}update();requestAnimationFrame(loop);window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{clearInput();if(document.hidden)save();else{last=performance.now();lastHUD=-Infinity;last2D=-Infinity;update()}});


/* D28-H original offline soundscape and effects. No microphone/network. */
const AudioH=(()=>{
 let ctx=null,bus=null,ambient=null,key=null,pending=false,paused=false,epoch=0,error=null;
 let lastPos=null,travel=0,lastStep=-Infinity,fx=new Set(),lastFx=new Map(),cache=new Map(),noiseCache=new Map();
 const volume=()=>Number.isFinite(+S.ambientVolumeF)?Math.max(0,Math.min(1,+S.ambientVolumeF)):.4;
 const fxVolume=()=>Number.isFinite(+S.effectsVolumeH)?Math.max(0,Math.min(1,+S.effectsVolumeH)):.55;
 const enabled=()=>!!S.ambientF||!!S.effectsH||!!S.musicI;
 const zoneKey=z=>z==='museum'?null:z==='town'?'town':isSea(z)?'underwater':['beach','asia_coast'].includes(z)?'coast':['forest','mainland','asia_east','asia_southeast','amazon','australia'].includes(z)?'forest':null;

 /* D28-I: original regional music and local recorded water layer.
    A single HRTF source is positioned relative to the camera; no network audio. */
 const musicVolume=()=>Number.isFinite(+S.musicVolumeI)?Math.max(0,Math.min(1,+S.musicVolumeI)):.28;
 let music=null,musicKey=null,water=null,waterKey=null,waterPending=null,waterToken=0,waterFault=null;
 const musicThemes={forest:[60,64,67,69,67,64,62,67],town:[65,69,72,69,67,64,67,60],beach:[62,66,69,74,69,66,64,69],sea:[57,60,64,67,64,60,55,62],mainland:[55,59,62,67,64,62,59,57],museum:[60,65,69,72,69,65,62,67]};
 const theme=z=>isSea(z)?'sea':musicThemes[z]?z:'forest';
 function makeMusic(k){
  const rate=16000,seconds=16,n=rate*seconds,b=ctx.createBuffer(1,n,rate),a=b.getChannelData(0),notes=musicThemes[k];
  const hz=m=>440*Math.pow(2,(m-69)/12);
  for(let i=0;i<n;i++){
   const t=i/rate,beat=Math.floor(t/2),u=t%2,f=hz(notes[beat]),bass=hz(notes[Math.floor(beat/2)*2]-12);
   const env=Math.min(1,u/.09)*Math.exp(-u*1.8),bed=.55+.45*Math.sin(Math.PI*u/2)**2;
   const fade=Math.min(1,t/.12,(seconds-t)/.12);
   a[i]=fade*(.075*env*(Math.sin(t*f*2*Math.PI)+.2*Math.sin(t*f*4*Math.PI))+.035*bed*Math.sin(t*bass*2*Math.PI));
  }
  return b;
 }
 function stopMusic(){if(music){try{music.source.stop()}catch{}try{music.source.disconnect();music.gain.disconnect()}catch{}music=null}musicKey=null}
 function stopWater(){waterToken++;waterPending=null;if(water){try{water.source.stop()}catch{}try{water.source.disconnect();water.gain.disconnect();water.pan?.disconnect()}catch{}water=null}waterKey=null}
 function updateMusic(){
  if(!S.musicI||musicVolume()===0){stopMusic();return}
  const k=theme(S.zone);if(music&&musicKey===k){music.gain.gain.setTargetAtTime(musicVolume()*.55,ctx.currentTime,.12);return}
  stopMusic();
  try{const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=makeMusic(k);source.loop=true;source.connect(gain);gain.connect(ctx.destination);gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(musicVolume()*.55,ctx.currentTime+.4);source.start();music={source,gain};musicKey=k}catch(e){stopMusic();error=String(e)}
 }
 function nearestWater(z,x,y){
  if(z==='beach')return {key:'coast-wave',x,z:4};
  if(z!=='forest'&&z!=='mainland')return null;
  const pts=typeof GEO27C!=='undefined'?GEO27C.streams[z]?.pts:null;
  let best=null,bd=Infinity;
  if(pts)for(let i=1;i<pts.length;i++){const [ax,az]=pts[i-1],[bx,bz]=pts[i],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,u=l?Math.max(0,Math.min(1,((x-ax)*dx+(y-az)*dz)/l)):0,px=ax+u*dx,pz=az+u*dz,d=Math.hypot(px-x,pz-y);if(d<bd){bd=d;best={key:z==='forest'?'forest-rivulet':'stream',x:px,z:pz}}}
  return best;
 }
 function waterPose(point,x,z,yaw){
  const dx=point.x-x,dz=point.z-z,d=Math.hypot(dx,dz);
  // Camera forward is (-sin(yaw),-cos(yaw)); right is (cos(yaw),-sin(yaw)).
  return {right:dx*Math.cos(yaw)-dz*Math.sin(yaw),forward:dx*Math.sin(yaw)+dz*Math.cos(yaw),gain:Math.max(0,1-d/18)**2};
 }
 let recordedLoadState='idle',recordedCache=null;
 function currentWater(){const p=S.ambientF&&volume()>0?nearestWater(S.zone,S.x,S.z):null;return p&&waterPose(p,S.x,S.z,window.getCameraYaw?.()||0).gain>0?p:null}
 function ensureRecordedI(){
  if(window.DokuRecordedI||window.DokuRecordedIEnabled===false||recordedLoadState!=='idle')return;
  recordedLoadState='loading';
  try{const s=document.createElement('script');s.src='data/recorded28i.js';s.onload=()=>{recordedLoadState=window.DokuRecordedI?'ready':'failed'};s.onerror=()=>{recordedLoadState='failed'};document.head.append(s)}catch{recordedLoadState='failed'}
 }
 function updateWater(){
  const point=S.ambientF&&volume()>0?nearestWater(S.zone,S.x,S.z):null;
  const pose=point?waterPose(point,S.x,S.z,window.getCameraYaw?.()||0):null;
  if(pose?.gain>0)ensureRecordedI();
  const payload=point&&window.DokuRecordedI?.[point.key];
  if(!pose||pose.gain<=0||!payload){if(water||waterPending)stopWater();return}
  if(water&&waterKey===point.key){
   water.gain.gain.setTargetAtTime(volume()*.42*pose.gain,ctx.currentTime,.15);
   if(water.pan){water.pan.positionX.setTargetAtTime(pose.right,ctx.currentTime,.15);water.pan.positionZ.setTargetAtTime(pose.forward,ctx.currentTime,.15)}
   return;
  }
  if(waterPending===point.key||waterFault===point.key)return;
  stopWater();const token=++waterToken;waterPending=point.key;
  Promise.resolve().then(()=>{if(recordedCache?.key===point.key&&recordedCache.payload===payload)return recordedCache.buffer;if(typeof payload!=='string'||payload.length>4000000)throw Error('recording size');const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));return ctx.decodeAudioData(bytes.buffer)}).then(buffer=>{
   if(token!==waterToken)return;
   if(paused||document.hidden||!S.ambientF||ctx.state!=='running'||currentWater()?.key!==point.key){stopWater();return}
   if(!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>30||buffer.numberOfChannels!==1||buffer.length*4>8000000)throw Error('recording format or budget');
   recordedCache={key:point.key,payload,buffer};
   const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffer;src.loop=true;src.connect(gain);gain.gain.value=0;
   let pan=null;
   if(ctx.createPanner){const candidate=ctx.createPanner();if(candidate.positionX&&candidate.positionZ&&candidate.positionY){pan=candidate;pan.panningModel='HRTF';pan.rolloffFactor=0;pan.positionY.value=0;gain.connect(pan);pan.connect(ctx.destination)}else gain.connect(ctx.destination)}else gain.connect(ctx.destination);
   src.start();water={source:src,gain,pan};waterKey=point.key;waterPending=null;updateWater();
  }).catch(e=>{if(token===waterToken){waterPending=null;waterFault=point.key;error=String(e)}});
 }

 function make(k){
  const rate=22050,n=rate*12,b=ctx.createBuffer(2,n,rate),L=b.getChannelData(0),R=b.getChannelData(1);
  let seed=8121,low=0,mid=0,side=0;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1};
  const birds=[[1.4,2300,-.6],[1.78,2650,-.6],[5.1,1950,.65],[8.6,2450,.3],[8.92,2100,.3]];
  for(let i=-rate;i<n;i++){
   const t=i/rate,w=rnd();low+=.016*(w-low);mid+=.11*(w-mid);side+=.07*(rnd()-side);
   const breath=.65+.19*Math.sin(t*Math.PI/3)+.12*Math.sin(t*Math.PI/1.5);let v=0,p=0;
   if(k==='forest'){v=.25*mid*breath+.32*low;p=.05*side;for(const [start,f,pan] of birds){const d=t-start;if(d>=0&&d<.18){const q=.034*Math.sin(Math.PI*d/.18)**2*Math.sin(2*Math.PI*(f*d+450*d*d));v+=q;p+=q*pan*.6}}v+=.006*(.6+.4*Math.sin(t*12))*Math.sin(t*2*Math.PI*3300);}
   if(k==='coast'){const surge=.32+.68*(.5+.5*Math.sin(t*Math.PI/3-1))**3;v=surge*(.78*mid+.8*low+.12*w);p=surge*.09*side;}
   if(k==='underwater'){v=.95*low+.06*mid+.015*Math.sin(t*2*Math.PI*54)*breath;p=.025*side;}
   if(k==='town'){v=.38*low+.08*mid*breath;p=.02*side;}
   if(i>=0){const fade=Math.max(0,Math.min(1,i/(rate*.16),(n-1-i)/(rate*.16)));L[i]=Math.max(-.8,Math.min(.8,(v+p)*fade));R[i]=Math.max(-.8,Math.min(.8,(v-p)*fade));}
  }return b;
 }
/* D28-J: recorded nature beds. One mono loop per layer, short stereo width delay,
   per-zone mix, lazy payload (data/recorded28j.js). Recordings are public-domain /
   CC0 field recordings; the synthetic bed stays underneath so a missing payload
   never silences the world. No network, no microphone. */
const bedZones={
 forest:[['birds',.55],['cicada',.34],['wind-leaves',.30]],
 mainland:[['birds',.60],['wind-leaves',.28]],
 asia_east:[['birds',.55],['cicada',.30],['wind-leaves',.26]],
 asia_southeast:[['birds',.50],['cicada',.36],['wind-leaves',.28]],
 amazon:[['rain',.48],['birds',.42],['cicada',.24]],
 australia:[['birds',.48],['wind-leaves',.34]],
 beach:[['wind-leaves',.20]],
 asia_coast:[['wind-leaves',.18]],
 sea:[['underwater',.55]],
 reef:[['underwater',.60]]
};
const BED_GAIN=2.2,BED_LOOPS=4,BED_BYTES=6000000,BED_PAYLOAD=3600000;
let bedScript='idle',bedError=null,bedBytes=0;
const bedCache=new Map(),bedLayers=new Map(),bedPending=new Set();
function ensureRecordedJ(){
 if(window.DokuRecordedJ||bedScript!=='idle')return;
 if(typeof document==='undefined'||typeof document.createElement!=='function'){bedScript='unavailable';return}
 bedScript='loading';
 try{const s=document.createElement('script');s.src='data/recorded28j.js';s.onload=()=>{bedScript=window.DokuRecordedJ?'ready':'failed'};s.onerror=()=>{bedScript='failed'};document.head.append(s)}catch{bedScript='failed'}
}
function bedEvict(keep){
 if(!bedCache.size)return;
 const live=new Set([...bedLayers.keys(),keep]);
 while(bedCache.size>BED_LOOPS||bedBytes>BED_BYTES){
  const victim=[...bedCache.keys()].find(k=>!live.has(k));
  if(!victim)break;
  const old=bedCache.get(victim);bedCache.delete(victim);bedBytes-=old.bytes;
 }
}
function stopBed(key){
 const l=bedLayers.get(key);if(!l)return;
 bedLayers.delete(key);
 try{l.gain.gain.setTargetAtTime(0,ctx.currentTime,.12)}catch{}
 try{l.src.stop(ctx.currentTime+.4)}catch{}
 try{l.src.disconnect();l.gain.disconnect();for(const n of l.tail||[])try{n.disconnect()}catch{}}catch{}
}
function stopBeds(){for(const key of [...bedLayers.keys()])stopBed(key)}
function startBed(key,buffer,w){
 try{
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.loop=true;gain.gain.setValueAtTime(0,ctx.currentTime);src.connect(gain);
  const tail=[];
  if(typeof ctx.createStereoPanner==='function'&&typeof ctx.createDelay==='function'){
   const late=ctx.createDelay(.08);late.delayTime.value=.011;
   const gl=ctx.createGain(),gr=ctx.createGain(),pl=ctx.createStereoPanner(),pr=ctx.createStereoPanner();
   gl.gain.value=.60;gr.gain.value=.60;pl.pan.value=-.42;pr.pan.value=.42;
   gain.connect(gl);gl.connect(pl);pl.connect(ctx.destination);
   gain.connect(late);late.connect(gr);gr.connect(pr);pr.connect(ctx.destination);
   tail.push(late,gl,gr,pl,pr);
  }else gain.connect(ctx.destination);
  src.start(0,Math.random()*Math.max(0,buffer.duration-.5));
  gain.gain.linearRampToValueAtTime(Math.min(1,volume()*w*BED_GAIN),ctx.currentTime+.8);
  bedLayers.set(key,{src,gain,w,tail});
 }catch(e){bedError=String(e)}
}
function loadBed(key,payload,w){
 if(bedPending.has(key))return;
 const hit=bedCache.get(key);
 if(hit&&hit.payload===payload){bedCache.delete(key);bedCache.set(key,hit);startBed(key,hit.buffer,w);return}
 if(typeof payload!=='string'||payload.length>BED_PAYLOAD||typeof ctx.decodeAudioData!=='function'){bedError='recording payload';return}
 bedPending.add(key);
 const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));
 Promise.resolve().then(()=>ctx.decodeAudioData(bytes.buffer)).then(buffer=>{
  bedPending.delete(key);
  if(!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>20||buffer.numberOfChannels!==1||buffer.length*4>3000000)throw Error('recording format or budget');
  const b=buffer.length*4;bedCache.set(key,{payload,buffer,bytes:b});bedBytes+=b;bedEvict(key);
  if(paused||document.hidden||!S.ambientF||ctx.state!=='running'||!(bedZones[S.zone]||[]).some(([k])=>k===key))return;
  const live=bedLayers.get(key);if(live){live.gain.gain.setTargetAtTime(Math.min(1,volume()*w*BED_GAIN),ctx.currentTime,.2);return}
  startBed(key,buffer,w);
 }).catch(e=>{bedPending.delete(key);bedError=String(e)});
}
function updateBeds(){
 if(!S.ambientF||volume()===0||!ctx||ctx.state!=='running'||paused||document.hidden){stopBeds();return}
 const want=bedZones[S.zone]||[];
 if(!want.length){stopBeds();return}
 ensureRecordedJ();
 const data=window.DokuRecordedJ;
 if(!data){stopBeds();return}
 const live=want.filter(([k])=>!!data[k]);
 for(const key of [...bedLayers.keys()])if(!live.some(([k])=>k===key))stopBed(key);
 for(const [key,w] of live){
  const payload=data[key];
  const live=bedLayers.get(key);
  if(live){live.gain.gain.setTargetAtTime(Math.min(1,volume()*w*BED_GAIN),ctx.currentTime,.2);continue}
  const hit=bedCache.get(key);
  if(hit&&hit.payload===payload)startBed(key,hit.buffer,w);
  else loadBed(key,payload,w);
 }
}
function bedActive(){return !!(window.DokuRecordedJ&&(bedZones[S.zone]||[]).length&&bedLayers.size)}
function bedGain(){return bedActive()?.16:.4}
 function stopAmbient(){if(ambient){try{ambient.stop()}catch{}try{ambient.disconnect()}catch{}ambient=null}key=null;if(bus)bus.gain.value=0}
 function stopFX(){for(const v of [...fx]){try{v.stop()}catch{}try{v.disconnect()}catch{}}fx.clear()}
 function halt(){epoch++;pending=false;stopAmbient();stopFX();stopMusic();stopWater();stopBeds();lastPos=null;travel=0}
 function tick(){
  if(!S.effectsH||fxVolume()===0)stopFX();
  if(!ctx||paused||document.hidden||!enabled()||ctx.state!=='running'){stopAmbient();stopMusic();stopWater();stopBeds();audioHintD29E();return}
  updateMusic();updateWater();updateBeds();
  const k=S.ambientF?zoneKey(S.zone):null;if(!k){stopAmbient();return}
  if(k===key&&ambient){bus.gain.setTargetAtTime(volume()*bedGain(),ctx.currentTime,.06);return}
  stopAmbient();
  try{if(!cache.has(k))cache.set(k,make(k));ambient=ctx.createBufferSource();ambient.buffer=cache.get(k);ambient.loop=true;ambient.connect(bus);bus.gain.setValueAtTime(0,ctx.currentTime);bus.gain.linearRampToValueAtTime(volume()*bedGain(),ctx.currentTime+.25);ambient.start();key=k;error=null}catch(e){stopAmbient();error=String(e)}
 }
 async function unlock(){if(!enabled()||document.hidden)return;paused=false;if(pending&&ctx?.state==='running')return;
  try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio unavailable');ctx=new AC();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)}
   const token=++epoch;pending=true;try{await ctx.resume();if(token!==epoch)return;pending=false;error=null;tick()}catch(e){if(token!==epoch)return;pending=false;error=String(e)}
  }catch(e){pending=false;error=String(e)}
 }
 function voice(kind,duration,f0,f1,gain,noise=false){
  if(!ctx||fx.size>=8)return false;
  let source=null,amp=null,filter=null;
  try{const t=ctx.currentTime;amp=ctx.createGain();amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(Math.max(.0001,gain*fxVolume()),t+.018);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
   if(noise){const rate=ctx.sampleRate||22050,n=Math.ceil(rate*duration),cacheKey=rate+':'+n;let b=noiseCache.get(cacheKey);if(!b){b=ctx.createBuffer(1,n,rate);const a=b.getChannelData(0);let s=12345;for(let i=0;i<n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a[i]=(s/4294967296*2-1)*(1-i/n)}if(noiseCache.size>=4)noiseCache.delete(noiseCache.keys().next().value);noiseCache.set(cacheKey,b)}source=ctx.createBufferSource();source.buffer=b;filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=f0;source.connect(filter);filter.connect(amp)}
   else{source=ctx.createOscillator();source.type='sine';source.frequency.setValueAtTime(f0,t);source.frequency.exponentialRampToValueAtTime(f1,t+duration);source.connect(amp)}
   amp.connect(ctx.destination);fx.add(source);source.onended=()=>{fx.delete(source);try{source.disconnect();filter?.disconnect();amp.disconnect()}catch{}};source.start(t);source.stop(t+duration+.005);return true
  }catch(e){if(source)fx.delete(source);try{source?.disconnect();filter?.disconnect();amp?.disconnect()}catch{}error=String(e);return false}
 }
 function effect(kind,now=performance.now()){
  if(!S.effectsH||!ctx||ctx.state!=='running'||paused||document.hidden||fxVolume()===0)return false;
  const gap=kind==='step'||kind==='swim'?160:350;
  if(now-(lastFx.get(kind)??-Infinity)<gap)return false;
  let ok=false;
  if(kind==='step'||kind==='swim'){const f=kind==='swim'?450:S.zone==='town'?900:S.zone==='beach'?1300:650;ok=voice(kind,.14,f,f,.055,true)}
  else if(kind==='discover')ok=voice(kind,.28,520,780,.09);
  else if(kind==='observe'||kind==='correct')ok=voice(kind,.24,660,990,.08);
  else if(kind==='wrong')ok=voice(kind,.24,340,210,.055);
  if(ok)lastFx.set(kind,now);return ok;
 }
 function movement(t){
  if(!S.effectsH||paused||document.hidden||busy||!$('quickMenu').hidden||!move.size){lastPos=null;travel=0;return}
  const current={zone:S.zone,x:S.x,z:S.z};
  if(!lastPos||lastPos.zone!==current.zone){lastPos=current;travel=0;return}
  const d=Math.hypot(current.x-lastPos.x,current.z-lastPos.z);lastPos=current;if(d>1.5){travel=0;return}
  travel+=d;const swim=isSea(S.zone),step=swim?.9:.52;
  if(travel>=step&&t-lastStep>=(swim?450:260)){travel=0;if(effect(swim?'swim':'step',t))lastStep=t}
 }
 function suspend(){paused=true;halt();if(ctx?.state==='running')ctx.suspend().catch(()=>{})}
 /* D29-E: iOS pauses WebAudio when the app loses focus or is interrupted by a call.
    Resume on every return path; the next touch retries if WebKit still refuses. */
 function resumeAudio(){if(!enabled()||document.hidden)return;paused=false;if(!ctx){unlock();return}try{const p=ctx.resume?.();if(p&&p.catch)p.catch(()=>{})}catch(e){}tick();audioHintD29E()}
 let hintNode=null;
 function audioHintD29E(){
  try{
   if(!window.webkit?.messageHandlers||!enabled())return;
   if(ctx&&ctx.state==='running'){if(hintNode){hintNode.remove();hintNode=null}return}
   if(!hintNode){hintNode=document.createElement('div');hintNode.id='audioHintD29E';
    hintNode.textContent=locale()==='ja'?'🔇 画面をタップすると音が鳴ります':'🔇 Tap the screen to enable sound';
    hintNode.style.cssText='position:fixed;z-index:9;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);background:#102322e0;color:#f6e7b0;font-size:11px;padding:5px 10px;border-radius:99px;border:1px solid #f6e7b055;pointer-events:none';document.body.appendChild(hintNode)}
  }catch(e){}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else resumeAudio()});
 window.addEventListener('pageshow',()=>resumeAudio());
 window.addEventListener('focus',()=>resumeAudio());
 document.addEventListener('doku-resume-audio',()=>resumeAudio());
 window.dokuResumeAudio=resumeAudio;
 window.dokuAudioDiagnostics=()=>Object.assign(AudioH.status(),{state:ctx?.state||'none',sampleRate:ctx?.sampleRate||0,baseLatency:ctx?.baseLatency??null,webAudio:!!(window.AudioContext||window.webkitAudioContext),iosBridge:!!window.webkit?.messageHandlers?.dokuSave,visibility:document.visibilityState});
 window.addEventListener('pagehide',suspend);
 setTimeout(()=>audioHintD29E(),1500);
 for(const e of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(e,v=>{if(v.isTrusted&&enabled()&&(paused||!ctx||ctx.state!=='running'))unlock()},{passive:true,capture:true});
 setInterval(tick,350);
 const oldSuspend=window.dokuSuspend;window.dokuSuspend=()=>{suspend();oldSuspend?.()};
 // D29-E: iOS can drop the context into 'interrupted' after a call or Siri; keep retrying.
 try{const watch=()=>{if(ctx){ctx.onstatechange=()=>{if(enabled()&&!document.hidden&&ctx.state!=='running')setTimeout(resumeAudio,120)}}};setTimeout(watch,0)}catch(e){}
 return {unlock,tick,suspend,halt,volume,fxVolume,musicVolume,effect,movement,status:()=>({enabled:!!S.ambientF,volume:volume(),key,context:ctx?.state||'not-created',playing:!!ambient,loop:ambient?.loop||false,duration:ambient?.buffer?.duration||0,cached:[...cache.keys()],error,effects:!!S.effectsH,effectsVolume:fxVolume(),voices:fx.size,noiseBuffers:noiseCache.size,music:musicKey,recordedWater:waterKey,recordingAvailable:!!window.DokuRecordedI,recordedLoadState,recordedCache:recordedCache?.key||null,spatialWater:!!water?.pan,channels:ambient?.buffer?.numberOfChannels||0,recordedBeds:{loaded:!!window.DokuRecordedJ,state:bedScript,playing:[...bedLayers.keys()],cache:[...bedCache.keys()],bytes:bedBytes,pending:[...bedPending],error:bedError},bedMix:(bedZones[S.zone]||[]).map(([k,w])=>k+':'+w).join(',')})};
})();
const AmbientF=AudioH;
window.ambientStatusF=AudioH.status;
window.dokuEffectH=(kind)=>AudioH.effect(kind);


