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
 const yaw=p.yaw*Math.sin(tt*p.fy*6.283+ph)*k;
 const bob=p.bob*Math.sin(tt*p.fb*6.283+ph*1.7)*k;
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
