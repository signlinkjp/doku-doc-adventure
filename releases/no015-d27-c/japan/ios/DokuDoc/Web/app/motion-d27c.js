/* No.015-D27-C: natural idle / crawl / swim / threat motion profiles.
   Two layers:
   - GLB models (data/wild.js) animate in the vertex shader; motionMode27C() picks the mode.
   - procedural models animate through motionV27C(), which rotates, lifts and (within the
     observation distance) slightly exaggerates the whole body in detailed015D().
   All profiles are bounded: nothing moves faster than ~0.06 m and the ground contact stays. */
const MOT27C={
 crawl:{yaw:.10,fy:.09,bob:.004,fb:.50,s:.00},     /* starfish, urchins, worms: slow creep */
 slither:{yaw:.26,fy:.13,bob:.010,fb:.75,s:.00},    /* vipers, sea snakes: lateral sway */
 swim:{yaw:.17,fy:.26,bob:.045,fb:1.05,s:.03},      /* fish: heading weave + bob */
 drift:{yaw:.34,fy:.09,bob:.055,fb:.52,s:.02},      /* jellyfish / floats: pulse-drift */
 plant:{yaw:.028,fy:.33,bob:.004,fb:.85,s:.00},     /* plants, mushrooms: wind sway */
 insect:{yaw:.15,fy:1.05,bob:.010,fb:2.20,s:.00},   /* hornets, centipedes: quick jitter */
 shell:{yaw:.05,fy:.07,bob:.003,fb:.45,s:.00},      /* cones, shells */
 still:{yaw:0,fy:0,bob:0,fb:0,s:0}
};
const MCLASS27C={
 habu:'slither',hime:'slither',taiwan:'slither',seasnake:'slither',jp_mamushi:'slither',jp_yamakagashi:'slither',
 star:'crawl',urchin:'crawl',flowerurchin:'crawl',worm:'crawl',d17_centipede:'insect',coconut:'insect',
 cone:'shell',shellfood:'shell',jp_neptunea:'shell',d17_abalone:'shell',
 octo:'crawl',stone:'crawl',smallstone:'crawl',onioko:'swim',lion:'swim',catfish:'swim',iramo:'swim',
 puffer:'swim',ok_parrotfish:'swim',ok_boxfish:'swim',foodfish:'swim',d17_carp:'swim',d17_eel:'swim',
 jelly:'drift',physalia:'drift',velella:'drift',
 anemone:'plant',anemone2:'plant',hanabusa:'plant',firecoral:'plant',hydroid:'plant',lyngbya:'plant',
 d17_hornet:'insect',d17_redback:'insect',d17_brownwidow:'insect',
 cleaner:'still',medicine:'still',battery:'still'
};
const MMODE27C={star:6,cone:6,seasnake:7,puffer:7,octo:1,jelly:2,stone:3,lion:4,ok_canetoad:3,
 jp_flyagaric:8,jp_lilyvalley:8,jp_digitalis:8,d17_hornet:8};
function motionMode27C(id,near){
 if(id==='puffer')return near?9:7;
 if(id==='octo')return near?1:1;
 return MMODE27C[id]||0;
}
function motionAngle27C(id,t){
 const cls=MCLASS27C[id]||'plant',p=MOT27C[cls];
 return p.yaw*.6*Math.sin(t*.001*p.fy*6.283+1.3);
}
function motionV27C(e,t){
 const cls=e.habitatD27?.mode==='exhibit'?'still':MCLASS27C[e.id]||'plant',p=MOT27C[cls],tt=t*.001,ph=e.x*.7+e.z*.3;
 const near=Math.hypot(e.x-S.x,e.z-S.z)<2.4;
 const d=Math.hypot(e.x-S.x,e.z-S.z),k=e.sightingD28?1+.25*Math.max(0,1-d/2.4):near?1.85:1;
 const gait=gaitD28E(e,t), yaw=p.yaw*Math.sin(tt*p.fy*6.283+ph)*k*(.55+.45*gait.activity);
 const bob=p.bob*Math.sin(tt*p.fb*6.283+ph*1.7)*k*(.35+.65*gait.activity);
 let s=1+p.s*Math.sin(tt*p.fb*3.1+ph);
 if(e.id==='puffer')s=near?1.12:1+.02*Math.sin(tt*.9);
 return {yaw,bob,s,ca:Math.cos(yaw),sa:Math.sin(yaw)};
}
window.motionStatus27C=()=>{
 const ids=entries.filter(e=>e.habitatD27?.mode!=='exhibit').map(e=>e.id);
 const profiles={};for(const id of ids)profiles[id]=MCLASS27C[id]||'plant';
 const m0=motionV27C({id:'habu',x:10,z:10},0),m1=motionV27C({id:'habu',x:10,z:10},2600);
 return {profiles,classes:Object.keys(MOT27C),glbModes:MMODE27C,moving:Object.values(profiles).filter(c=>c!=='still').length,
  posesDiffer:Math.abs(m0.yaw-m1.yaw)>1e-4||Math.abs(m0.bob-m1.bob)>1e-5,
  bounded:ids.every(id=>{const a=motionV27C({id,x:20,z:20},1500),b=motionV27C({id,x:20,z:20},7900);
   return Math.abs(a.yaw)<=.6&&Math.abs(a.bob)<=.12&&a.s>.85&&a.s<1.2&&Math.abs(b.yaw)<=.6})};
};


/* D28-D: bounded, local waypoint motion for repeated wildlife sightings only.
   No pursuit, no new encounters/rewards, no changes to canonical specimen anchors. */
const roamStatesD28D=new WeakMap();
const ROAM_D28D={slither:[.65, .22],crawl:[.38,.09],swim:[.85,.34],drift:[.60,.16],insect:[.42,.24],shell:[.15,.05]};
function roamStateD28D(e){
 if(roamStatesD28D.has(e))return roamStatesD28D.get(e);
 const spec=ROAM_D28D[MCLASS27C[e.id]||'plant'];
 if(!e.sightingD28||e.habitatD27?.mode!=='wild'||!spec||['physalia','velella'].includes(e.id)){roamStatesD28D.set(e,null);return null;}
 const x=e.x,z=e.z,seed=d26Hash(e.sightingIdD28),E=fieldSizeD26(e.zone),sea=isSea(e.zone);let target=null;
 for(let k=0;k<12&&!target;k++){
  const a=(seed%628)/100+k*Math.PI/6,dx=Math.cos(a)*spec[0],dz=Math.sin(a)*spec[0];
  let legal=true;
  for(let i=0;i<=100;i++){const px=x+dx*i/100,pz=z+dz*i/100;
   if(px<1.2||pz<1.2||px>E-1.2||pz>E-1.2||!clearAtD26(e.zone,px,pz)||(!sea&&e.zone!=='beach'&&water27C(e.zone,px,pz))||(i%10===0&&!e.habitatD27.habitats.some(h=>habitatAt27C(e.zone,px,pz).has(h)))){legal=false;break;}}
  if(legal)target={dx,dz};
 }
 const s=target?{x,z,...target,speed:spec[1],progress:0,dir:1,rest:(seed%17)/10,heading:Math.atan2(target.dx,target.dz)}:null;roamStatesD28D.set(e,s);return s;
}
let lastRoamD28D=null;
function advanceWildlifeD28D(t){
 const dt=lastRoamD28D===null?0:Math.max(0,Math.min(.05,(t-lastRoamD28D)/1000));lastRoamD28D=t;
 if(!dt||busy||document.hidden||!$('quickMenu').hidden||!D27Z.has(S.zone))return;
 let routeBuilds=0;
 for(const e of sightingsForD28C(S.zone)){
  const d=Math.hypot(e.x-S.x,e.z-S.z);if(d<3.2||d>24)continue;
  if(!roamStatesD28D.has(e)&&routeBuilds++>=1)continue;
  const s=roamStateD28D(e);if(!s)continue;
  if(s.rest>0){s.rest=Math.max(0,s.rest-dt);continue;}
  const length=Math.hypot(s.dx,s.dz), edge=s.dir>0?1-s.progress:s.progress;
  const ease=Math.max(.28,Math.min(1,edge*5+.28,(1-edge)*5+.28));
  const next=Math.max(0,Math.min(1,s.progress+s.dir*s.speed*dt*ease/length));
  const x=s.x+s.dx*next,z=s.z+s.dz*next;
  if(Math.hypot(x-S.x,z-S.z)<3.2)continue;
  if(!clearAtD26(e.zone,x,z)){s.dir*=-1;s.rest=1.2;continue;}
  s.progress=next;e.x=x;e.z=z;s.lastMove=t;
  if(next===0||next===1){s.dir*=-1;s.rest=1.2;}
 }
}
const discoverySeenD28D=new Set();
function discoveryD28D(){
 if(busy||document.hidden||!$('quickMenu').hidden||!D27Z.has(S.zone)||performance.now()<noticeUntil)return;
 const e=zoneEntriesD26(S.zone).filter(e=>e.habitatD27?.mode==='wild'&&!S.observed.includes(e.id)&&!discoverySeenD28D.has(S.zone+'|'+e.id)&&dist(e)<=6&&visible27(e)).sort((a,b)=>dist(a)-dist(b))[0];
 if(!e)return;discoverySeenD28D.add(S.zone+'|'+e.id);window.dokuEffectH?.('discover');
 say(locale()==='ja'?'生物を発見！ 安全な距離から観察しよう。':'Wildlife spotted! Observe from a safe distance.');
}
function sightingMarkerD28D(e,t){
 const mastered=S.master.includes(e.id),seen=S.observed.includes(e.id),d=Math.hypot(e.x-S.x,e.z-S.z);
 const pulse=!mastered&&!seen&&e.habitatD27?.mode==='wild'&&d<=6;
 return {size:pulse?.22+.045*(1+Math.sin(t*.004)): .22,color:mastered?'#a9e66d':e.habitatD27?.mode==='exhibit'?'#8fd0e8':seen?'#b2cbc3':'#ffe49a'};
}

/* D28-E: visual gait linked to motion, not new physics or rewards. */
function gaitD28E(e,t){
 const s=roamStatesD28D.get(e), stationary=e.habitatD27?.mode==='exhibit';
 const active=!stationary&&(!e.sightingD28||(s&&s.rest<=0&&Number.isFinite(s.lastMove)&&t>=s.lastMove&&t-s.lastMove<180));
 const phase=t*.001*6.2831853*2.1+(d26Hash(e.sightingIdD28||e.id)%100)/16;
 return {activity:active?1:0,phase,step:i=>Math.sin(phase+i*Math.PI)* (active?1:.12)};
}
