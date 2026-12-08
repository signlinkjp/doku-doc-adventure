// No.015-C2: five CC0 Kenney meshes, quantized from original GLBs, palette adapted.
const meshData015C2=/*__ASSET_GEOMETRY__*/;
const assetMeshes015C2=Object.fromEntries(Object.entries(meshData015C2).map(([name,data])=>{
 const bytes=Uint8Array.from(atob(data.v),c=>c.charCodeAt(0));
 const p=i=>[bytes[i*3]/255-.5,bytes[i*3+1]/255,bytes[i*3+2]/255-.5];
 return [name,data.g.map(([material,b64])=>{const idx=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),v=[];
 for(let i=0;i<idx.length;i+=3){const a=p(idx[i]),b=p(idx[i+1]),c=p(idx[i+2]),u=b.map((x,j)=>x-a[j]),w=c.map((x,j)=>x-a[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n);if(l<1e-9)continue;for(const pt of [a,b,c])v.push(...pt,...n.map(x=>x/l));}
 return {material,m:buffer(v)};})];
}));
let assetDraws015C2={};
function place015C2(name,x,y,z,w,h,d,angle=0,sea=false){const pal={woodBark:'#806044',leafsGreen:name==='palm'?'#477e48':'#427445',grass:name==='rock'?(sea?'#8d9b89':'#b0b39b'):'#527b43',dirt:sea?'#8c9990':'#c4bba1',colorRed:'#c84945'};
 for(const {material,m} of assetMeshes015C2[name])mesh(m,x,y,z,w,h,d,pal[material]||'#708b5b',rotY(angle));
 assetDraws015C2[name]=(assetDraws015C2[name]||0)+1;
}
function decor015C2(zone){
 if(!['forest','town','beach','sea','reef'].includes(zone))return;
 const sea=isSea(zone),low=S.quality==='low',limit=low?5:18;
 // Fixed 3m lattice with deterministic jitter; decorative, not educational models.
 let candidates=[];for(let ix=Math.max(0,Math.floor(S.x/3)-4);ix<=Math.min(32,Math.floor(S.x/3)+4);ix++)for(let iz=Math.max(0,Math.floor(S.z/3)-4);iz<=Math.min(32,Math.floor(S.z/3)+4);iz++){
  let seed=ix*103+iz*17+zone.length*19,x=ix*3+.65+1.5*rnd013(seed),z=iz*3+.65+1.5*rnd013(seed+17),dist=Math.hypot(x-S.x,z-S.z);if(dist>10||dist<.75||(!sea&&(Land.path(zone,x,z)||Land.hit(zone,x,z)||Math.hypot(x-5.85,z-6.55)<1.1))||(zone==='beach'&&z<3)||entries.some(e=>e.zone===zone&&Math.hypot(e.x-x,e.z-z)<1.0)||Math.hypot(x-zones[zone].supply[0],z-zones[zone].supply[1])<1)continue;
  candidates.push({seed,x,z,dist});}
 candidates.sort((a,b)=>a.dist-b.dist);
 for(const {seed,x,z} of candidates.slice(0,limit)){let type=sea?'rock':zone==='town'?'flower':zone==='beach'?(seed%3===0?'leaf':'rock'):(seed%4===0?'flower':seed%4===1?'rock':'leaf');let h=type==='rock'?.12+.10*rnd013(seed+3):.32+.38*rnd013(seed+3),r=meshData015C2[type].ratio;place015C2(type,x,.025,z,h*r[0],h,h*r[1],seed*.41,sea);}
}
window.assetStatus015C2=()=>({counts:{...assetDraws015C2},models:Object.fromEntries(Object.entries(assetMeshes015C2).map(([n,g])=>[n,g.reduce((s,x)=>s+x.m.count/3,0)]))});
