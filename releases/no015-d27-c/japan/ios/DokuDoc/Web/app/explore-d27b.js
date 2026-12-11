/* D27B: integrated with D26 geometry, entries, save and training. Classic script. */
const D27Z=new Set(['forest','mainland','town','beach','sea']);
function habitatAt27(zone,x,z){
 const tags=new Set(); if(zone==='sea'){const near=Ocean.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<4);tags.add(near?'reef':'sandy_bottom');if(z<fieldSizeD26(zone)*.25)tags.add('shallow_water');return tags;}
 if(zone==='beach'){tags.add(z<fieldSizeD26(zone)*.25?'shallow_water':'beach');tags.add('sand');return tags;}
 const props=Land.visible(zone,x,z,9),trees=props.filter(o=>['pine','tropical','palm','canopy'].includes(o.kind)),build=props.some(o=>['lab','clinic','house'].includes(o.kind));
 if(zone==='town'||build){tags.add('garden');tags.add('street');}if(trees.length){tags.add('forest');}else tags.add('grass');
 // Riverbanks and deadwood substrates are not yet modeled; never infer them from a path or tree density.
 return tags;
}
const placement27={};
function applyHabitat27(){
 const occupied=new Map(entries.map(e=>[e.id,[e.x,e.z,e.zone]]));
 for(const e of entries){const m=HAB27[e.id];if(!m||!D27Z.has(e.zone))continue;const E=fieldSizeD26(e.zone),posts=districtList26(e.zone),orig=[e.x,e.z];
  const legal=(x,z)=>x>=1.2&&z>=1.2&&x<=E-1.2&&z<=E-1.2&&clearAtD26(e.zone,x,z)&&Math.hypot(x-5,z-5)>2&&Math.hypot(x-5.85,z-6.55)>2&&posts.every(p=>Math.hypot(x-p.x,z-p.z)>3.8)&&[...occupied].every(([id,[a,b,q]])=>id===e.id||q!==e.zone||Math.hypot(x-a,z-b)>=2.7);
  const matches=(x,z)=>m.mode==='exhibit'?posts.some(p=>(p.kind==='lab'||p.kind==='dive')&&Math.hypot(x-p.x,z-p.z)<10):m.habitats.some(h=>habitatAt27(e.zone,x,z).has(h));
  // Unverified candidates retain D26 locations; no invented distribution claim.
  let best=null,score=Infinity;if(m.status!=='candidate'||!clearAtD26(e.zone,...orig)){
   const options=[orig]; for(const p of posts)for(let k=0;k<12;k++)for(const r of [5.5,8,12]){const a=k*Math.PI/6;options.push([p.x+Math.cos(a)*r,p.z+Math.sin(a)*r]);}
   for(const [x,z] of options){if(!legal(x,z)||(m.status!=='candidate'&&!matches(x,z)))continue;const s=Math.hypot(x-orig[0],z-orig[1]);if(s<score){best=[x,z];score=s;}}
  }
  if(best){[e.x,e.z]=best;occupied.set(e.id,[e.x,e.z,e.zone]);}
  e.habitatD27=m;placement27[e.id]={mode:m.mode,status:m.status,matched:matches(e.x,e.z),moved:!!best&&score>0,zone:e.zone};
 }
}
function visible27(e){if(!e||e.zone!==S.zone)return false;const d=dist(e);if(d>6)return false;const steps=Math.ceil(d/.4);for(let i=1;i<steps;i++){const f=i/steps,x=S.x+(e.x-S.x)*f,z=S.z+(e.z-S.z)*f;if(isSea(S.zone)?Ocean.hit(x,z,Ocean.height()+(Ocean.creatureY(e)-Ocean.height())*f):Land.hit(S.zone,x,z))return false;}return true;}
function observable27(){if(!D27Z.has(S.zone))return null;return zoneEntriesD26(S.zone).filter(e=>dist(e)<=6&&visible27(e)).sort((a,b)=>dist(a)-dist(b))[0]||null;}
function nearestPost27(kind){return districtList26(S.zone).filter(p=>p.kind===kind).map(p=>({...p,distance:Math.hypot(p.x-S.x,p.z-S.z)})).sort((a,b)=>a.distance-b.distance)[0]||null;}
function exploreHint27(){if(!D27Z.has(S.zone))return '';const e=zoneEntriesD26(S.zone).filter(e=>!S.observed.includes(e.id)).sort((a,b)=>dist(a)-dist(b))[0],ja=locale()==='ja',kinds=isSea(S.zone)?[['dive','調査','Survey']]:[['lab','研究所','Lab'],['clinic','救助','Rescue'],['supply','補給','Supply']];return [e?(ja?'未観察 ':'Unobserved ')+Math.round(dist(e))+'m':(ja?'観察完了':'Observation complete'),...kinds.map(([kind,j,en])=>{const p=nearestPost27(kind);return p?(ja?j:en)+' '+Math.round(p.distance)+'m':''})].filter(Boolean).join(' · ');}
function habitatNote27(e){const m=e.habitatD27;if(!m)return '';const ja=locale()==='ja';return `<p class="muted">${m.mode==='exhibit'?(ja?'仮想展示・食品／生活安全教材（野生の生息地ではありません）':'Virtual safety exhibit, not a wild habitat'):m.status==='candidate'?(ja?'生息環境：追加確認中（架空配置）':'Habitat review pending; fictional placement'):(ja?'生息環境を参考にした架空配置':'Fictional placement informed by habitat')}</p>`;}
window.habitatStatus27=()=>({catalog:Object.keys(HAB27).length,placement:placement27,mode:'fictional'});
