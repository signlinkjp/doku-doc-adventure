/* No.015-D27-C: habitat substrates, placement and per-species habitat notes.
   Plain global script: loads before app/main.js. Fictional, deterministic geometry only —
   no real distribution maps, no random numbers. */
const HABITS27C=['forest','deep_forest','grass','garden','street','deadwood','riverbank','wetland','rock','sand','dune','shallow_water','rock_pool','reef','reef_garden','sandy_bottom'];
const clamp27C=(v,a,b)=>v<a?a:v>b?b:v;
const smooth27C=(a,b,v)=>{const t=clamp27C((v-a)/(b-a||1),0,1);return t*t*(3-2*t)};

function segDist27C(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;let t=l>.000001?((px-ax)*dx+(pz-az)*dz)/l:0;t=clamp27C(t,0,1);return Math.hypot(px-(ax+t*dx),pz-(az+t*dz))}
function polyDist27C(pts,px,pz){let d=1e9;for(let i=0;i<pts.length-1;i++)d=Math.min(d,segDist27C(px,pz,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1]));return d}
function polyPoint27C(pts,t){let total=0;const seg=[];for(let i=0;i<pts.length-1;i++){const L=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]);seg.push(L);total+=L}
 let s=t*total;for(let i=0;i<seg.length;i++){if(s<=seg[i]||i===seg.length-1){const f=seg[i]>.0001?clamp27C(s/seg[i],0,1):0;return [pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]}s-=seg[i]}return pts[0].slice()}

/* Beach waterline: wavy but stable, and flat (2.2) in front of the base camp so the
   existing D23 coast strip, net and swim area keep matching. */
function shoreW27C(x){return 2.25+.34*Math.sin(x*.37)+.20*Math.sin(x*1.31+1.7)+(x<13?0:.55*smooth27C(13,20,x))}

/* Water bodies. d = 0..1 depth-like blend used for the channel and the surface. */
function water27C(zone,x,z){
 if(zone==='sea')return null;
 const G=GEO27C;
 const st=G.streams[zone];
 if(st){const dd=polyDist27C(st.pts,x,z),edge=st.w*1.9;if(dd<edge)return{d:1-dd/edge,kind:'stream',edge:dd}}
 const p=G.ponds[zone];
 if(p){const r=Math.hypot(x-p.x,z-p.z);if(r<p.r)return{d:1-r/p.r,kind:'pond',edge:r}}
 if(zone==='beach'){
  const w=shoreW27C(x);if(z<w)return{d:1-clamp27C(z/w,0,1),kind:'sea',edge:z};
  for(const q of G.pools){const r=Math.hypot(x-q.x,z-q.z);if(r<q.r)return{d:.62,kind:'pool',edge:r}}
 }
 return null;
}

/* Ground relief in metres: gentle mounds, a shallow channel under the water,
   flattened at the base camp, on the bike trail (|x-z|) and on the beach berm. */
function reliefD27C(zone,x,z){
 if(zone==='sea'||zone==='museum')return 0;
 let h=0;
 for(const b of (GEO27C.relief[zone]||[])){const d2=((x-b[0])*(x-b[0])+(z-b[1])*(z-b[1]))/(b[2]*b[2]);if(d2<4)h+=b[3]*Math.exp(-d2*1.15)}
 if(h>0){
  const camp=Math.hypot(x-5,z-5);
  h*=smooth27C(7,19,camp)*smooth27C(1.1,3.4,Math.abs(x-z));
  if(zone==='beach')h*=smooth27C(4.2,7.5,z);
 }
 const w=water27C(zone,x,z);
 if(w&&w.kind!=='sea')h=Math.min(h,-.04);
 return Math.round(h*1000)/1000;
}
/* Channel bed: what the ground mesh and the walking avatar use inside the water. */
function groundY27C(zone,x,z){
 const h=reliefD27C(zone,x,z),w=water27C(zone,x,z);
 if(w&&w.kind!=='sea')return Math.round(Math.min(h,-.30*w.d)*1000)/1000;
 return h;
}

/* ---- deadwood: deterministic log sites, filtered against props, buildings and water ---- */
const LOGS27C={};
function logs27C(zone,props){
 if(LOGS27C[zone])return LOGS27C[zone];
 const raw=(GEO27C.logs[zone]||[]).slice(),out=[];
 for(const [x,z,a] of raw){
  if(water27C(zone,x,z))continue;
  if(Math.hypot(x-5,z-5)<8||Math.hypot(x-5.85,z-6.55)<8)continue;
  if((GEO27C.districtCentres[zone]||[]).some(c=>Math.hypot(c[0]-x,c[1]-z)<9))continue;
  if(props.some(o=>Math.abs(o.x-x)<o.w/2+1.4&&Math.abs(o.z-z)<o.d/2+1.4))continue;
  out.push({x,z,a,len:2.1+((Math.round(x*3+z*7)%7)*.16),r:.34+((Math.round(x*5+z*3)%5)*.02)});
 }
 LOGS27C[zone]=out;return out;
}
function logList27C(zone){return LOGS27C[zone]||[]}

/* ---- mossy stones and stumps: solid, low props along the banks and in the forest ---- */
const STONES27C={};
function stones27C(zone,props){
 if(STONES27C[zone])return STONES27C[zone];
 const out=[],E=fieldSizeD26(zone),st=GEO27C.streams[zone];
 const legalSpot=(x,z,own)=>{
  if(x<2||z<2||x>E-2||z>E-2)return false;
  if(water27C(zone,x,z))return false;
  if(Math.hypot(x-5,z-5)<6||Math.hypot(x-5.85,z-6.55)<6)return false;
  if(bootZone(zone)&&Math.abs(x-z)<.9)return false;
  const pond=GEO27C.ponds[zone];if(pond&&Math.hypot(x-pond.x,z-pond.z)<pond.r+1.2)return false;
  return !own.some(o=>Math.hypot(o.x-x,o.z-z)<(Math.hypot(o.w||1,o.d||1)+1.6)/2);
 };
 if(st){
  let k=0;
  for(let t=.06;t<.96;t+=.09){
   const [x,z]=polyPoint27C(st.pts,t),[x2,z2]=polyPoint27C(st.pts,Math.min(1,t+.02));
   const a=Math.atan2(z2-z,x2-x)+Math.PI/2,side=k%2?1:-1,r=st.w+1.9+(k%3)*.7;
   const px=x+Math.cos(a)*r*side,pz=z+Math.sin(a)*r*side;
   if(legalSpot(px,pz,props.concat(out)))out.push({kind:'mrock',x:px,z:pz,w:.9+(k%3)*.25,d:.8+(k%2)*.3,h:.42+(k%3)*.12,a:k*.9,stone:(k*2)%6});
   k++;
  }
 }
 for(let i=0;i<4;i++){
  const seed=Math.round(zone.length*97+i*311),x=(zone==='forest'?46:78)+(i*13.7)%60,z=(zone==='forest'?64:96)+(i*21.3)%70;
  if(legalSpot(x,z,props.concat(out)))out.push({kind:'mrock',x,z,w:.85+(i%3)*.3,d:.8+(i%2)*.35,h:.40+(i%3)*.14,a:i*1.3,stone:(i*5)%6});
 }
 for(let i=0;i<2;i++){
  const x=(zone==='forest'?70:110)+i*23.5,z=(zone==='forest'?100:130)-i*18;
  if(legalSpot(x,z,props.concat(out)))out.push({kind:'stump',x,z,w:.85,d:.85,h:.5,a:i*2.1});
 }
 STONES27C[zone]=out;return out;
}
function stoneList27C(zone){return STONES27C[zone]||[]}

/* ---- substrate tags at a point: what a creature standing here would be living on ---- */
function habitatAt27C(zone,x,z){
 const tags=new Set(),G=GEO27C;
 if(zone==='sea'){
  const near=Ocean.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<4.2);
  if(near){tags.add('reef');tags.add('reef_garden')}else tags.add('sandy_bottom');
  if(Ocean.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<9.5))tags.add('reef');
  if(z<fieldSizeD26(zone)*.25)tags.add('shallow_water');
  return tags;
 }
 if(zone==='beach'){
  const w=shoreW27C(x);
  tags.add('sand');
  if(z<w)tags.add('shallow_water');
  if(z>w+5.2)tags.add('dune');
  if(G.pools.some(q=>Math.hypot(q.x-x,q.z-z)<q.r)){tags.add('rock_pool');tags.add('shallow_water')}
  if(G.rocksBeach.some(q=>Math.hypot(q.x-x,q.z-z)<q.s*1.5))tags.add('rock_pool');
  if(logList27C('beach').some(l=>Math.hypot(l.x-x,l.z-z)<2.4))tags.add('deadwood');
  return tags;
 }
 const st=G.streams[zone],p=G.ponds[zone],w=water27C(zone,x,z);
 if(w){tags.add('riverbank');if(w.d>.45)tags.add('shallow_water')}
 else{
  if(st&&polyDist27C(st.pts,x,z)<4.4)tags.add('riverbank');
  if(p&&Math.hypot(x-p.x,z-p.z)<p.r+6)tags.add('wetland');
 }
 if(logList27C(zone).some(l=>Math.hypot(l.x-x,l.z-z)<2.5))tags.add('deadwood');
 const props=Land.visible(zone,x,z,9);
 const trees=props.filter(o=>['pine','tropical','palm','canopy','eucalyptus'].includes(o.kind)).length;
 const build=props.some(o=>['lab','clinic','house'].includes(o.kind));
 if(trees>=2)tags.add('forest');else tags.add('grass');
 if(trees>=3&&Math.abs(x-z)>9&&Math.hypot(x-5,z-7)>26)tags.add('deep_forest');
 if(build||zone==='town'){tags.add('garden');tags.add('street')}
 if(props.some(o=>o.kind==='rock'))tags.add('rock');
 return tags;
}

/* ---- sites: a pre-scored lattice of candidate positions with their substrate tags ---- */
const SITES27C={};
function sites27C(zone){
 if(SITES27C[zone])return SITES27C[zone];
 const E=fieldSizeD26(zone),out=[],seen=new Set();
 const add=(x,z)=>{if(x<1.4||z<1.4||x>E-1.4||z>E-1.4)return;const k=Math.round(x*4)+','+Math.round(z*4);if(seen.has(k))return;seen.add(k);out.push({x,z,tags:habitatAt27C(zone,x,z)})};
 const posts=districtList26(zone);
 for(const p of posts)for(let k=0;k<12;k++){const a=k*Math.PI/6;for(const r of [5.5,8,12])add(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)}
 for(const l of logList27C(zone))for(let k=0;k<8;k++){const a=k*Math.PI/4+.3;for(const r of [1.7,2.6])add(l.x+Math.cos(a)*r,l.z+Math.sin(a)*r)}
 const p=GEO27C.ponds[zone];
 if(p)for(let k=0;k<32;k++){const a=k*Math.PI/16;for(const r of [p.r+1.6,p.r+4.4,p.r+6.2])add(p.x+Math.cos(a)*r,p.z+Math.sin(a)*r)}
 const st=GEO27C.streams[zone];
 if(st)for(let t=0;t<=1.0001;t+=.02){const [x,z]=polyPoint27C(st.pts,t),a=Math.atan2(polyPoint27C(st.pts,Math.min(1,t+.02))[1]-z,polyPoint27C(st.pts,Math.min(1,t+.02))[0]-x)+Math.PI/2;for(const o of [-1,1])for(const r of [st.w+1.5,st.w+3.6])add(x+Math.cos(a)*r*o,z+Math.sin(a)*r*o)}
 if(zone==='beach'){for(const q of GEO27C.pools)for(let k=0;k<10;k++){const a=k*Math.PI/5;add(q.x+Math.cos(a)*(q.r+1.1),q.z+Math.sin(a)*(q.r+1.1))}
  for(const r of (GEO27C.rocksBeach||[]))for(let k=0;k<6;k++){const a=k*Math.PI/3+1;add(r.x+Math.cos(a)*(r.s+1.1),r.z+Math.sin(a)*(r.s+1.1))}}
 if(zone==='sea')for(const o of Ocean.obstacles)for(let k=0;k<10;k++){const a=k*Math.PI/5;for(const r of [2.6,4.2,6.0,8.2])add(o.x+Math.cos(a)*r,o.z+Math.sin(a)*r)}
 SITES27C[zone]=out;return out;
}

/* ---- placement: keep the D26/D27-B rules, but require a matching substrate ---- */
function legal27C(zone,x,z,id,occupied){
 if(x<1.2||z<1.2||x>fieldSizeD26(zone)-1.2||z>fieldSizeD26(zone)-1.2)return false;
 if(!clearAtD26(zone,x,z))return false;
 if(Math.hypot(x-5,z-5)<2||Math.hypot(x-5.85,z-6.55)<2)return false;
 if(districtList26(zone).some(p=>Math.hypot(x-p.x,z-p.z)<3.8))return false;
 // D27-C: reef species keep a wider berth so the sea does not pile up on one coral head
 const gap=zone==='sea'?4.4:3.0;
 for(const [oid,[a,b,q]] of occupied){if(oid!==id&&q===zone&&Math.hypot(x-a,z-b)<gap)return false}
 return true;
}
function habitatScore27C(site,habitats){
 for(let i=0;i<habitats.length;i++)if(site.tags.has(habitats[i]))return i;
 return -1;
}
function applyHabitat27C(){
 const occupied=new Map(entries.map(e=>[e.id,[e.x,e.z,e.zone]]));
 let moved=0,matched=0,exhibit=0;
 for(const e of entries){
  const extra=HAB27C[e.id],base=HAB27[e.id];
  if(!base)continue;
  const m=extra?{...base,...extra}:base;
  e.habitatD27=m;
  if(m.mode==='exhibit'){exhibit++;continue}
  if(!D27Z.has(e.zone)){m.status='candidate';continue}
  const orig=[e.x,e.z],hab=m.habitats||[];
  const origTags=habitatAt27C(e.zone,orig[0],orig[1]);
  const all=()=>[{s:{x:orig[0],z:orig[1],tags:origTags},rank:habitatScore27C({tags:origTags},hab),d:0}]
    .concat(sites27C(e.zone).map(s=>({s,rank:habitatScore27C(s,hab),d:Math.hypot(s.x-orig[0],s.z-orig[1])})))
    .filter(o=>o.rank>=0).sort((a,b)=>a.rank-b.rank||a.d-b.d);
  const pool=all();
  let best=null;
  for(const o of pool){if(legal27C(e.zone,o.s.x,o.s.z,e.id,occupied)){best=[o.s.x,o.s.z,o.rank,o.d];break}}
  if(!best&&legal27C(e.zone,orig[0],orig[1],e.id,occupied)){
   const t=habitatAt27C(e.zone,orig[0],orig[1]);const r=habitatScore27C({tags:t},hab);
   if(r>=0)best=[orig[0],orig[1],r,0];
  }
  if(best){if(best[3]>.05)moved++;e.x=best[0];e.z=best[1];occupied.set(e.id,[e.x,e.z,e.zone])}
  const tags=habitatAt27C(e.zone,e.x,e.z);
  if(hab.some(h=>tags.has(h)))matched++;
  m.status='verified';
  placement27[e.id]={mode:m.mode,status:m.status,matched:hab.some(h=>tags.has(h)),moved:!!best&&best[3]>.05,zone:e.zone,
    habitats:hab.slice(),substrates:[...tags]};
 }
 window.placement27C=()=>({moved,matched,exhibit,total:entries.length});
}
function habitatTags27C(e){return [...habitatAt27C(e.zone,e.x,e.z)]}
function habitatLabel27C(e){const m=e.habitatD27;return m&&m.label?m.label:''}
function habitatNote27C(e){const m=e.habitatD27;if(!m)return '';const ja=locale()==='ja';
 const label=m.label||'';
 if(m.mode==='exhibit')return `<p class="muted">${ja?'仮想展示・食品／生活安全教材（野生の生息地ではありません）':'Virtual safety exhibit, not a wild habitat'}</p>`;
 return `<p class="muted">${ja?'生息環境：'+(label||'未設定')+'（ゲーム内の架空配置・専門家監修なし）':'Habitat: '+(label||'n/a')+' (fictional in-game placement; not expert-reviewed)'}</p>`;
}
window.habitatStatus27C=()=>{
 const rows=entries.filter(e=>e.habitatD27&&e.habitatD27.mode!=='exhibit').map(e=>{
  const tags=habitatTags27C(e),hab=e.habitatD27.habitats||[];
  return {id:e.id,zone:e.zone,x:Math.round(e.x*100)/100,z:Math.round(e.z*100)/100,
   habitats:hab,substrates:tags,ok:hab.some(h=>tags.includes(h)),primary:hab[0],rank:habitatScore27C({tags:new Set(tags)},hab)};});
 return {catalog:Object.keys(HAB27C).length,exhibits:entries.filter(e=>e.habitatD27?.mode==='exhibit').length,
  wild:rows.length,fail:rows.filter(r=>!r.ok||r.rank<0).length,rows,
  logs:Object.fromEntries(['forest','mainland','town','beach'].map(z=>[z,logList27C(z).length])),
  water:{forest:!!GEO27C.streams.forest,mainland:!!GEO27C.streams.mainland,ponds:Object.keys(GEO27C.ponds).length}};
};

/* D28-B: town sightings share canonical curriculum IDs; they are not extra lessons.
 * All coordinates are fictional. No actual distribution map, no new medical claims.
 * The fixed additional sites do not move with the player or overwrite canonical anchors. */
let townSightingsD28=[];
function buildTownSightingsD28(){
 const zone='town',E=fieldSizeD26(zone),out=[];
 const ids=['d17_brownwidow','jp_oleander','d17_redback','d17_brugmansia','d17_zephyranthes','d17_centipede'];
 const originals=ids.map(id=>entries.find(e=>e.id===id&&e.habitatD27?.mode==='wild')).filter(Boolean);
 if(!originals.length){townSightingsD28=[];return out}
 const occupied=entries.filter(e=>e.zone===zone).map(e=>[e.x,e.z]);
 const posts=districtList26(zone);
 function add(tx,tz,preferred){
  const candidates=[];
  for(let r=0;r<=7;r+=1.25){const steps=r===0?1:16;for(let k=0;k<steps;k++){
   const a=k*2*Math.PI/steps,x=tx+r*Math.cos(a),z=tz+r*Math.sin(a);
   if(x<1.5||z<1.5||x>E-1.5||z>E-1.5||Math.hypot(x-5,z-5)<3.2||!clearAtD26(zone,x,z))continue;
   if(posts.some(p=>Math.hypot(x-p.x,z-p.z)<3.8)||occupied.some(([u,v])=>Math.hypot(x-u,z-v)<3.2))continue;
   const tags=habitatAt27C(zone,x,z);
   // Do not place a centipede in a location lacking rock/deadwood habitat.
   const e=[...originals.slice(preferred),...originals.slice(0,preferred)].find(e=>e.habitatD27.habitats.some(h=>tags.has(h)));
   if(!e)continue;
   candidates.push({x,z,e,r,preferred:e===originals[preferred]});
  }}
  candidates.sort((a,b)=>Number(b.preferred)-Number(a.preferred)||a.r-b.r);
  const p=candidates[0];if(!p)return;
  const e=p.e;out.push({...e,zone,x:p.x,z:p.z,sightingD28:true,curriculumEntryD28:e,sightingIdD28:'town-'+out.length});occupied.push([p.x,p.z]);
 }
 // Three early encounters, then a regular grid throughout the large town.
 [[10,5],[5,12],[15,14]].forEach(([x,z],i)=>add(x,z,i%originals.length));
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)add(10+i*(E-20)/5,10+j*(E-20)/5,(i*3+j)%originals.length);
 // Ensure at least one suitable deadwood encounter, if the map supplies a safe site.
 const cent=originals.findIndex(e=>e.id==='d17_centipede');if(cent>=0)for(const l of logList27C(zone))add(l.x+2,l.z,cent);
 townSightingsD28=out;return out;
}
window.townSightingsStatusD28=()=>townSightingsD28.map(e=>({id:e.id,site:e.sightingIdD28,x:e.x,z:e.z}));
/* D28-C: repeated observation sites, never extra curriculum entries. */
const regionalSightingsD28C=new Map();
function buildRegionalSightingsD28C(){
 regionalSightingsD28C.clear();
 for(const zone of ['forest','beach','sea','mainland']){
  const E=fieldSizeD26(zone),pool=entries.filter(e=>e.zone===zone&&e.habitatD27?.mode==='wild'),out=[];
  const occupied=entries.filter(e=>e.zone===zone).map(e=>[e.x,e.z]),wild=pool.map(e=>[e.x,e.z]);
  const counts=new Map(pool.map(e=>[e.id,0])),posts=districtList26(zone);
  const targets=[];
  if(zone==='beach'){for(let x=8;x<E-2;x+=12)targets.push([x,6],[x,13]);}
  else{const n=Math.ceil(E/22);for(let j=0;j<n;j++)for(let i=0;i<n;i++)targets.push([(i+.5)*E/n,(j+.5)*E/n]);}
  const primaryCount=targets.length;
  if(zone!=='beach')for(let x=2;x<E;x+=4)for(let z=2;z<E;z+=4)targets.push([x,z]);
  for(let ti=0;ti<targets.length;ti++){
   const [tx,tz]=targets[ti];
   const minD=ti<primaryCount?9:17.5;
   if(wild.some(([x,z])=>(x-tx)**2+(z-tz)**2<minD*minD))continue;
   let best=null;
   for(const r of [0,2,4,6]){const n=r?8:1;for(let k=0;k<n;k++){
    const a=k*Math.PI*2/n,x=tx+r*Math.cos(a),z=tz+r*Math.sin(a);
    if(x<1.5||z<1.5||x>E-1.5||z>E-1.5||Math.hypot(x-5,z-5)<3.2)continue;
    if(occupied.some(([u,v])=>Math.hypot(x-u,z-v)<4)||posts.some(p=>Math.hypot(x-p.x,z-p.z)<3.8)||!clearAtD26(zone,x,z))continue;
    if(!isSea(zone)&&zone!=='beach'&&water27C(zone,x,z))continue;
    const tags=habitatAt27C(zone,x,z);
    const matches=pool.filter(e=>e.habitatD27.habitats.some(h=>tags.has(h))).sort((a,b)=>counts.get(a.id)-counts.get(b.id)||a.id.localeCompare(b.id));
    if(matches.length){best={x,z,e:matches[0]};break;}
   }if(best)break;}
   if(!best)continue;
   const {x,z,e}=best;counts.set(e.id,counts.get(e.id)+1);occupied.push([x,z]);wild.push([x,z]);
   out.push({...e,x,z,sightingD28:true,curriculumEntryD28:e,sightingIdD28:zone+'-'+out.length});
  }
  regionalSightingsD28C.set(zone,out);
 }
}
function sightingsForD28C(zone){return zone==='town'?townSightingsD28:regionalSightingsD28C.get(zone)||[];}
/* Fixed work budget: closest sites get full models, remaining sites get a light locator.
   No changes to the existing one textured wildlife draw / three cached models. */
function wildlifeDrawPlanD28C(list,x,z,quality){
 const cap=quality==='low'?5:quality==='high'?12:8;
 const visible=list.map(e=>({e,d:Math.hypot(e.x-x,e.z-z)})).filter(o=>o.d<18).sort((a,b)=>a.d-b.d);
 return {full:visible.slice(0,cap).map(o=>o.e),markers:visible.slice(cap).map(o=>o.e),cap};
}
window.regionalSightingsStatusD28C=()=>Object.fromEntries(['forest','town','beach','sea','mainland'].map(z=>[z,sightingsForD28C(z).map(e=>({id:e.id,site:e.sightingIdD28,x:e.x,z:e.z}))]));
