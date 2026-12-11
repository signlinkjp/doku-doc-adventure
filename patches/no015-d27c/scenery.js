/* No.015-D27-C: high-detail but light scenery layer.
   Everything here is procedural and cached: no new texture or GLB files, so the D26
   split payload (index.html ~23KB, 10 lazy data files) and its frame budget stay intact.
   Functions are called from app/render.js inside render(); nothing runs at parse time. */
function sceneReset27C(){for(const k in scene27C)scene27C[k]=0;if(typeof propCount27C!=='undefined')for(const k in propCount27C)propCount27C[k]=0}
const scene27C={tiles:0,stream:0,pond:0,shore:0,pool:0,log:0,fern:0,sapling:0,reed:0,rock:0,coral:0,fan:0,kelp:0};

/* ---------- ground: displaced, textured 20 m tiles (replaces the flat terrain014B tiles) ---------- */
const tiles27C=new Map();
function tileCachePut27C(key,m){
 tiles27C.set(key,m);
 if(tiles27C.size>14){const old=tiles27C.keys().next().value,om=tiles27C.get(old);if(gl&&om&&om.b){gl.deleteBuffer(om.b);perf8.uploaded--;perf8.bytes-=om.v.length*4;if(bound===om)bound=null}perf8.allocated--;tiles27C.delete(old)}
}
function tileMesh27C(zone,ix,iz){
 const key=zone+':'+ix+':'+iz,hit=tiles27C.get(key);
 if(hit){tiles27C.delete(key);tiles27C.set(key,hit);return hit}
 const N=16,size=20,v=[],H=[];
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*size/N,z=j*size/N;H.push([x,groundY27C(zone,ix*size+x,iz*size+z),z])}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const a=H[j*(N+1)+i],b=H[j*(N+1)+i+1],c=H[(j+1)*(N+1)+i+1],d=H[(j+1)*(N+1)+i];
  const n=norm(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]));
  for(const q of [a,b,c,a,c,d])v.push(q[0],q[1],q[2],n[0],n[1],n[2]);
 }
 const m=buffer(v);m.ground=true;m.style015D=S.quality==='low'?1:12;
 tileCachePut27C(key,m);return m;
}
function terrainD27C(zone){
 if(zone==='museum'||isSea(zone)){terrain014B(zone);return}
 if(!gl||previewMode||S.quality==='low'){terrain014B(zone);return}
 const gx=Math.floor(S.x/20),gz=Math.floor(S.z/20),col=zones[zone].ground;
 for(let ix=Math.max(0,gx-1);ix<=Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gx+1);ix++)
  for(let iz=Math.max(0,gz-1);iz<=Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gz+1);iz++)
   mesh(tileMesh27C(zone,ix,iz),ix*20,0,iz*20,1,1,1,col);
}

/* ---------- water: stream ribbon, ponds, marsh, beach shore, tide pools ---------- */
const streamCache27C={};
function streamSamples27C(zone){
 if(streamCache27C[zone])return streamCache27C[zone];
 const st=GEO27C.streams[zone];if(!st)return (streamCache27C[zone]=[]);
 const total=st.pts.reduce((s,p,i)=>i? s+Math.hypot(p[0]-st.pts[i-1][0],p[1]-st.pts[i-1][1]):0,0);
 const n=Math.max(8,Math.ceil(total/1.15)),out=[];
 for(let i=0;i<=n;i++){const t=i/n,[x,z]=polyPoint27C(st.pts,t),[x2,z2]=polyPoint27C(st.pts,Math.min(1,t+.004));
  const dx=x2-x,dz=z2-z,l=Math.hypot(dx,dz)||1;out.push([x,z,-dz/l,dx/l,Math.hypot(dx,dz)>0?t:t]);}
 return (streamCache27C[zone]=out);
}
function ribbon27C(zone,pts,w,y,color,widthFn){
 const v=[];
 for(let i=0;i<pts.length-1;i++){
  const [x,z,nx,nz]=pts[i],[x2,z2,nx2,nz2]=pts[i+1];
  const w1=widthFn?widthFn(i):w,w2=widthFn?widthFn(i+1):w;
  const A=[x+nx*w1,y,z+nz*w1],B=[x-nx*w1,y,z-nz*w1],C=[x2+nx2*w2,y,z2+nz2*w2],D=[x2-nx2*w2,y,z2-nz2*w2];
  for(const p of [A,C,D,A,D,B])v.push(p[0],p[1],p[2],0,1,0);
 }
 if(!v.length)return null;const m=buffer(v);m.ground=true;m.water27C=true;return m;
}
const waterMesh27C={};
function streamMesh27C(zone){
 if(waterMesh27C[zone])return waterMesh27C[zone];
 const st=GEO27C.streams[zone];if(!st)return null;
 const s=streamSamples27C(zone),wob=i=>st.w*(.82+.18*Math.sin(i*.7)+.06*Math.sin(i*2.3));
 const outer=ribbon27C(zone,s,st.w,0.012,'#3f7d7a',wob);
 const inner=ribbon27C(zone,s,st.w*.30,0.02,'#9dd0c5',i=>st.w*.30*(.8+.2*Math.sin(i*.7)));
 return (waterMesh27C[zone]={outer,inner,pond:null});
}
const pondMesh27C={};
function pondDisc27C(zone,y,color,r,segments=40){
 const key=r+':'+y+':'+color;if(pondMesh27C[key])return pondMesh27C[key];
 const v=[];
 for(let i=0;i<segments;i++){const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;
  const p=[Math.cos(a)*r,y,Math.sin(a)*r],q=[Math.cos(b)*r,y,Math.sin(b)*r];
  for(const t of [[0,y,0],p,q])v.push(t[0],t[1],t[2],0,1,0);}
 const m=buffer(v);m.ground=true;m.water27C=true;return (pondMesh27C[key]=m);
}
const marshCache27C={};
function marshReeds27C(zone){
 if(marshCache27C[zone])return marshCache27C[zone];
 const p=GEO27C.ponds[zone];if(!p)return (marshCache27C[zone]=[]);
 const out=[];
 for(let i=0;i<46;i++){const a=i*2.399+.7,r=p.r+1.1+(i%5)*1.05,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;
  if(water27C(zone,x,z))continue;out.push([x,z,i*.37]);}
 return (marshCache27C[zone]=out);
}
const reedMesh27C={};
function reedClumpMesh27C(){
 if(reedMesh27C.m)return reedMesh27C.m;
 const v=[];
 const stalk=(bx,bz,h,lean,ang,rad,head)=>{
  const dx=Math.cos(ang)*lean,dz=Math.sin(ang)*lean;
  const segs=3;
  for(let i=0;i<segs;i++){
   const t0=i/segs,t1=(i+1)/segs;
   const p0=[bx+dx*t0*t0, h*t0, bz+dz*t0*t0],p1=[bx+dx*t1*t1, h*t1, bz+dz*t1*t1];
   const r0=rad*(1-t0*.55),r1=rad*(1-t1*.55);
   for(let k=0;k<4;k++){
    const a0=k*Math.PI/2,a1=(k+1)*Math.PI/2;
    const A=[p0[0]+Math.cos(a0)*r0,p0[1],p0[2]+Math.sin(a0)*r0],B=[p0[0]+Math.cos(a1)*r0,p0[1],p0[2]+Math.sin(a1)*r0];
    const C=[p1[0]+Math.cos(a1)*r1,p1[1],p1[2]+Math.sin(a1)*r1],D=[p1[0]+Math.cos(a0)*r1,p1[1],p1[2]+Math.sin(a0)*r1];
    const nx=Math.cos((a0+a1)/2),nz=Math.sin((a0+a1)/2);
    for(const q of [A,B,C,A,C,D])v.push(q[0],q[1],q[2],nx,.25,nz);
   }
  }
  if(head){const tip=[bx+dx,h,bz+dz];for(let k=0;k<6;k++){const a0=k*Math.PI/3,a1=(k+1)*Math.PI/3;
   v.push(tip[0]+Math.cos(a0)*rad*1.9,tip[1]-.11,tip[2]+Math.sin(a0)*rad*1.9,tip[0],tip[1]+.16,tip[2],tip[0]+Math.cos(a1)*rad*1.9,tip[1]-.11,tip[2]+Math.sin(a1)*rad*1.9);}}
 };
 for(let i=0;i<7;i++){const a=i*1.1,r=.09+(i%3)*.06;stalk(Math.cos(a)*r,Math.sin(a)*r,.55+i%4*.19,.10+.05*(i%3),a,.016+i%2*.006,i%3===0)}
 const m=buffer(v);return (reedMesh27C.m=m);
}
/* shallow water: translucent so the gravel bed and pebbles read through it */
function drawWaterMesh27C(m,x,y,z,color,alpha){
 if(!m)return;
 if(alpha>=.99||!gl){mesh(m,x,y,z,1,1,1,color);return}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.uniform1f(loc.alpha7,alpha);
 try{mesh(m,x,y,z,1,1,1,color)}finally{gl.uniform1f(loc.alpha7,1);gl.depthMask(true);gl.disable(gl.BLEND);bound=null;}
}
function waterD27C(zone,t){
 if(zone==='museum')return;
 if(isSea(zone)){reef27C(zone,t);return}
 const wm=streamMesh27C(zone);
 if(wm){bankDraw27C(zone);if(wm.outer)drawWaterMesh27C(wm.outer,0,0,0,'#28636b',.99);if(wm.inner)drawWaterMesh27C(wm.inner,0,0,0,'#9dd0c5',.22);scene27C.stream=1;}
 const p=GEO27C.ponds[zone];
 if(p){
  const m=pondDisc27C(zone,.014,'#1d4b55',p.r,44);drawWaterMesh27C(m,p.x,0,p.z,'#1d4b55',.99);
  const m2=pondDisc27C(zone,.022,'#24565f',p.r*.34,24);drawWaterMesh27C(m2,p.x,0,p.z,'#24565f',.99);
  scene27C.pond=1;
  const reeds=marshReeds27C(zone),rm=reedClumpMesh27C();let n=0;
  for(const [x,z,a] of reeds){const d=Math.hypot(x-S.x,z-S.z);if(d>16||n>=(S.quality==='high'?10:6))continue;
   mesh(rm,x,groundY27C(zone,x,z),z,.9+a*.2,.95+a*.25,.9+a*.2,'#6d8f46',rotY(a));n++}
  scene27C.reed=n;
 }
 if(zone==='beach')beachShore27C(zone,t);
}

/* ---------- beach: whole-width shoreline, foam, wet sand, rock outcrops, tide pools ---------- */
const shoreMesh27C={};
function beachShore27C(zone,t){
 const E=fieldSizeD26(zone);
 if(!shoreMesh27C.strip){
  const mk=(from,to,color)=>{const v=[];for(let x=0;x<E-1;x+=1){
    const w0=from(x),w1=from(x+1),z0=to(x),z1=to(x+1);
    const A=[x,w0,0],B=[x+1,w1,0],C=[x+1,z1,0],D=[x,z0,0];
    for(const p of [A,B,C,A,C,D])v.push(p[0],.03,p[1],0,1,0);}
   const m=buffer(v);m.ground=true;m.water27C=true;return m};
  shoreMesh27C.strip=mk(x=>0,x=>Math.max(.55,shoreW27C(x)-.55),'#3f7f8f');
  shoreMesh27C.shallow=mk(x=>Math.max(.55,shoreW27C(x)-.55),x=>shoreW27C(x),'#6fb2b8');
  shoreMesh27C.foam=mk(x=>shoreW27C(x)-.05,x=>shoreW27C(x)+.06,'#e8f6f0');
  shoreMesh27C.wet=mk(x=>shoreW27C(x)+.06,x=>shoreW27C(x)+1.35,'#c3a469');
 }
 mesh(shoreMesh27C.strip,0,0,0,1,1,1,'#3f7f8f');
 mesh(shoreMesh27C.shallow,0,0,0,1,1,1,'#6fb2b8');
 mesh(shoreMesh27C.foam,0,0,0.001+0.002*Math.sin(t*.0016),1,1,1,'#e8f6f0');
 mesh(shoreMesh27C.wet,0,0,0,1,1,1,'#c3a469');
 scene27C.shore=1;
 let pools=0,rocks=0;
 for(const r of GEO27C.rocksBeach){const d=Math.hypot(r.x-S.x,r.z-S.z);if(d>26)continue;
  if(rocks<(S.quality==='high'?6:3)){rockDraw11(r.x,r.z,r.s*1.5,r.s*.75,r.s*1.3);rocks++;scene27C.rock=rocks}}
 for(const q of GEO27C.pools){const d=Math.hypot(q.x-S.x,q.z-S.z);if(d>24||pools>=4)continue;
  const m=pondDisc27C(zone,.028,'#4d8b93',q.r,20);mesh(m,q.x,0,q.z,1,1,1,'#4d8b93');pools++;scene27C.pool=pools;}
 // shoreline grass tufts on the dry sand
 for(let i=0;i<10;i++){const x=S.x-9+i*2.1,z=shoreW27C(S.x-9+i*2.1)+1.9+((i*7)%3)*.5;if(z>E-2)continue;
  if(Land.hit(zone,x,z))continue;limb([x,groundY27C(zone,x,z),z],[x+.05,.30+groundY27C(zone,x,z),z+.02],.012,'#88a15c');}
}

/* ---------- fallen logs (also solid props, see main.js) ---------- */
function logsD27C(zone,t){
 if(!['forest','mainland','town','beach'].includes(zone))return;
 const list=logList27C(zone);let n=0;
 for(const l of list){const d=Math.hypot(l.x-S.x,l.z-S.z);if(d>15||n>=3)continue;
  const y=groundY27C(zone,l.x,l.z),c=Math.cos(l.a),s=Math.sin(l.a),half=l.len/2;
  const ax=l.x-c*half,az=l.z-s*half,bx=l.x+c*half,bz=l.z+s*half;
  if(n<2&&propsReady27C()&&ensureProp27C('trunk')){const dd=scanData015D4.trunk,g=dd.groups[0],spanY=(g.span||[1,.1,1])[1];
   if(d<17&&drawProp27C('trunk',0,l.x,groundY27C(zone,l.x,l.z)+spanY*l.len*.5,l.z,l.len,l.a)){n++;scene27C.log++;propCount27C.trunk++;continue}}
  if(n===0&&S.quality==='high'&&d<7){if(drawNatureG('log',0,l.x,y+.01,l.z,1,1,l.a)){n++;scene27C.log++;continue}}
  limb([ax,y+l.r*.7,az],[bx,y+l.r*.7,bz],l.r*.92,'#6b5133',l.r*.8);
  ball(ax,y+l.r*.75,az,l.r*.5,l.r*.46,l.r*.5,'#7d6440');
  ball(bx,y+l.r*.75,bz,l.r*.5,l.r*.46,l.r*.5,'#7d6440');
  for(let k=0;k<3;k++){const f=.25+k*.24,x=l.x-c*half*(1-f*2),z=l.z-s*half*(1-f*2),a=l.a+1.15+k*.5;
   limb([x,y+l.r*.9,z],[x+Math.cos(a)*.34,y+l.r*1.5,z+Math.sin(a)*.34],.045,'#5d452e');}
  ball(l.x-c*.1,y+l.r*1.02,l.z-s*.1,l.r*1.5,.10,l.r*1.5,'#5d7a3c');
  ball(l.x+c*.8,y+l.r*.95,l.z+s*.8,l.r*1.05,.09,l.r*1.05,'#557034');
  limb([l.x+c*.3,y+l.r*1.35,l.z+s*.3],[l.x+c*.34,y+l.r*1.9,l.z+s*.32],.03,'#4e6b34');
  n++;scene27C.log++;
 }
}

/* ---------- understorey: extra ferns, saplings and shrubs between the 8 m prop grid ---------- */
function understory27C(zone,t){
 if(!['forest','mainland','asia_east','asia_southeast'].includes(zone)||S.quality==='low')return;
 const low=S.quality!=='high',cap=low?5:9;
 let fern=0,tree=0;
 const gx=Math.floor(S.x/4),gz=Math.floor(S.z/4);
 for(let ix=Math.max(0,gx-3);ix<=gx+3;ix++)for(let iz=Math.max(0,gz-3);iz<=gz+3;iz++){
  if(ix<0||iz<0||ix*4>=fieldSizeD26(zone)||iz*4>=fieldSizeD26(zone))continue;
  const seed=ix*911+iz*577+zone.length*31;
  const x=ix*4+.4+3.2*rnd013(seed),z=iz*4+.4+3.2*rnd013(seed+13),d=Math.hypot(x-S.x,z-S.z);
  if(d<2.2||d>13)continue;
  if(water27C(zone,x,z)||Land.hit(zone,x,z)||Land.path(zone,x,z))continue;
  if(fieldEntriesD18(zone).some(e=>Math.hypot(e.x-x,e.z-z)<1.1))continue;
  if(logList27C(zone).some(l=>Math.hypot(l.x-x,l.z-z)<1.2))continue;
  const kind=Math.floor(rnd013(seed+29)*6);
  const y=groundY27C(zone,x,z);
  if(kind===0&&tree<3){tree7(x,z,2.1+1.5*rnd013(seed+7),seed*.31,2);scene27C.sapling++;continue}
  if((kind===1||kind===2)&&fern<cap){fernE(x,z,.42+.35*rnd013(seed+17),seed*.41);scene27C.fern++;continue}
  if(kind===3&&fern<cap){ball(x,y+.16,z,.36,.20,.34,'#416f38');ball(x+.14,y+.26,z-.1,.24,.15,.22,'#548447');scene27C.fern++;continue}
  if(kind===4&&fern<cap){mesh(detail015D2.fern,x,y+.02,z,.34,.34,.34,'#3f6f3d',rotY(seed*.27));scene27C.fern++;continue}
 }
}

/* ---------- coral reef enrichment ---------- */
const reefCache27C={};
function reefGardens27C(zone){
 if(reefCache27C[zone])return reefCache27C[zone];
 const out=[];
 for(const o of Ocean.obstacles){
  const seed=Math.round(o.x*7+o.z*13);
  for(let i=0;i<4;i++){const a=i*1.57+seed*.7,r=1.5+((seed+i*3)%3)*1.0;
   out.push({x:o.x+Math.cos(a)*r,z:o.z+Math.sin(a)*r,a:a+seed*.3,s:.7+((seed+i)%4)*.18,kind:(seed+i*5)%5});}
 }
 return (reefCache27C[zone]=out);
}
/* one merged low-poly coral head (spheres + stubs) so a garden costs one draw per coral */
let coralHeadMesh27C=null,coralFanMesh27C=null;
function coralHeadGeo27C(){
 if(coralHeadMesh27C)return coralHeadMesh27C;
 const v=[];
 const addSphere=(cx,cy,cz,r)=>{
  for(let i=0;i<sphere.length;i+=6){const x=sphere[i]*r+cx,yy=sphere[i+1]*r+cy,z=sphere[i+2]*r+cz;
   v.push(x,yy,z,sphere[i+3],sphere[i+4],sphere[i+5]);}
 };
 const K=7;
 for(let i=0;i<K;i++){
  const a=i*2.399,r=i===0?0:.14+.05*(i%3),yy=.08+(i===0?.06:.10+(i%4)*.075),rr=i===0?.17:.10+(i%3)*.028;
  addSphere(Math.cos(a)*r,yy,Math.sin(a)*r,rr);
 }
 coralHeadMesh27C=buffer(v);coralHeadMesh27C.style015D=0;return coralHeadMesh27C;
}
function coralFanGeo27C(){
 if(coralFanMesh27C)return coralFanMesh27C;
 const v=[];
 for(let i=0;i<9;i++){
  const a=-1.15+i*.287,len=.34+.12*(i%3),w=.045;
  const tip=[Math.cos(a)*len,len*.92,Math.sin(a)*len];
  const L=[-w,0,0],R=[w,0,0];
  const n=norm(cross([tip[0]-L[0],tip[1]-L[1],tip[2]-L[2]],[R[0]-L[0],R[1]-L[1],R[2]-L[2]]));
  for(const q of [L,R,tip])v.push(q[0],q[1],q[2],n[0],n[1],n[2]);
 }
 coralFanMesh27C=buffer(v);coralFanMesh27C.style015D=0;return coralFanMesh27C;
}
function coralFan27C(x,y,z,s,a,color,t){
 for(let i=0;i<5;i++){const b=a-.45+i*.22,lean=.34*s;
  limb([x,y,z],[x+Math.cos(b)*lean*(1+.06*Math.sin(t*.0013+i)),y+s*(.62+.12*Math.sin(i*2)),z+Math.sin(b)*lean*(1+.06*Math.cos(t*.0011+i))],.028*s,color);
  ball(x+Math.cos(b)*lean,y+s*(.64+.12*Math.sin(i*2)),z+Math.sin(b)*lean,.09*s,.07*s,.09*s,color);}
}
function branchCoral27C(x,y,z,s,a,color){
 for(let i=0;i<3;i++){const b=a+i*2.1;
  const p=[x+Math.cos(b)*.26*s,y+.30*s,z+Math.sin(b)*.26*s];
  limb([x,y,z],p,.05*s,color);
  for(let k=-1;k<=1;k++){const q=[p[0]+Math.cos(b+k*.6)*.17*s,y+.50*s+Math.abs(k)*.06*s,p[2]+Math.sin(b+k*.6)*.17*s];
   limb(p,q,.032*s,color);ball(q[0],q[1],q[2],.05*s,.05*s,.05*s,color);}}
}
function reef27C(zone,t){
 if(S.quality==='low')return;
 const list=reefGardens27C(zone);let coral=0,fan=0;
 for(const c of list){const d=Math.hypot(c.x-S.x,c.z-S.z);if(d>24)continue;
  const y=Ocean.creatureY({id:'star',x:c.x,z:c.z})*.35+.04,s=c.s*1.75;
  if(c.kind<=1){if(coral<(S.quality==='high'?8:5)){mesh(coralHeadGeo27C(),c.x,y,c.z,s*.9,s*.9,s*.9,c.kind?'#d4718f':'#d98a5c',rotY(c.a));coral++;scene27C.coral++}}
  else if(c.kind===2){if(fan<(S.quality==='high'?6:4)){mesh(coralFanGeo27C(),c.x,y,c.z,s*1.1,s*1.1,s*1.1,'#b0618a',rotY(c.a+Math.sin(t*.0007+c.x)*.05));fan++;scene27C.fan++}}
  else if(c.kind===3){if(coral<(S.quality==='high'?8:5)){for(let k=0;k<4;k++){const a=c.a+k*1.7;
    limb([c.x,y,c.z],[c.x+Math.cos(a)*.13,y+s*.62,c.z+Math.sin(a)*.13],.055*s,'#c9ad72');
    ball(c.x+Math.cos(a)*.13,y+s*.66,c.z+Math.sin(a)*.13,.08*s,.08*s,.08*s,'#9d854f')}
   coral++;scene27C.coral++}}
  else{if(coral<(S.quality==='high'?8:5)){ball(c.x,y+.12,c.z,.34*s,.26*s,.34*s,'#a98a55');
   for(let k=0;k<7;k++){const a=k*.897;limb([c.x,y+.18,c.z],[c.x+Math.cos(a)*.26*s,y+s*.42,c.z+Math.sin(a)*.26*s],.018,'#d8b878')}
   coral++;scene27C.coral++}}
 }
 // sea fans / kelp sway with the same clock as the ocean
 for(const c of list){const d=Math.hypot(c.x-S.x,c.z-S.z);if(d>18)continue;
  if(c.kind===2)continue;
  const y=Ocean.creatureY({id:'star',x:c.x,z:c.z})*.2+.02;
  if(scene27C.kelp<8){limb([c.x,y,c.z],[c.x+Math.sin(t*.0011+c.x)*.16,y+.58,c.z+Math.cos(t*.0009+c.z)*.13],.024,'#568257');scene27C.kelp++}
 }
}
let wildTries015D6=0;

/* ---------- CC0 prop payload (data/scenery27c.js): dead trunk, stump, roots, moss rocks,
   wetland/forest ground materials. Loaded lazily and independently of the D26 queue so the
   10-file D26 payload contract and its first-paint budget stay untouched. ---------- */
let D27C_LOADED=0,D27C_TRIES=0;
const bankCache27C={},propCount27C={trunk:0,rocks:0,stump:0,roots:0,bank:0};
function propsReady27C(){return typeof scanData015D4!=='undefined'&&!!scanData015D4.trunk}
function ensureProp27C(key){
 if(!propsReady27C()||!scanData015D4[key])return false;
 if(!scans015D4[key])initScans015D4([key]);
 return !!scans015D4[key]?.ready;
}
function d27cLoad(){
 const s=document.createElement('script');s.src='data/scenery27c.js';s.async=false;
 s.onload=()=>{D27C_LOADED=Date.now();bound=null;};
 s.onerror=()=>{if(++D27C_TRIES<4)setTimeout(d27cLoad,2600);};
 document.body.appendChild(s);
}
window.addEventListener('load',()=>setTimeout(d27cLoad,320));
window.d27cStatus=()=>({loaded:!!D27C_LOADED,tries:D27C_TRIES,keys:propsReady27C()?Object.keys(scanData015D4).filter(k=>['trunk','stump','roots','rocks','bed083','floor037'].includes(k)):[],draws:{...propCount27C},tris:propsReady27C()?Object.fromEntries(['trunk','stump','roots','rocks'].filter(k=>scanData015D4[k]).map(k=>[k,scanData015D4[k].tri])):{},bytes:{scenery27c:0}});

function uploadTex27C(o){
 if(!gl||!o||!o.v.length)return null;
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.v),gl.STATIC_DRAW);
 const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(o.idx),gl.STATIC_DRAW);
 perf8.allocated++;bound=null;
 return {vb,eb,count:o.idx.length};
}
function drawTexItem27C(key,item,x,y,z,color){
 const s=scans015D4[key];if(!gl||previewMode||!s?.ready||!item)return false;
 const d=scanData015D4[key];
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.wildMotion6,0);
 try{
  gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,1,1,1);gl.uniformMatrix3fv(loc.rotation,false,unit);
  gl.uniform3fv(loc.color,rgb(color||'#ffffff'));gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);
  gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,d.rough??1);gl.uniform1f(loc.metallic,d.metal??0);
  s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});
  gl.bindBuffer(gl.ARRAY_BUFFER,item.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,item.eb);
  for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
  gl.drawElements(gl.TRIANGLES,item.count,gl.UNSIGNED_SHORT,0);
  stats015B.draws++;stats015B.triangles+=item.count/3;stats015B.textured++;
  return true;
 }finally{gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}
}
function drawProp27C(key,gi,x,y,z,size,angle){
 const s=scans015D4[key];if(!gl||previewMode||!s?.ready)return false;
 const d=scanData015D4[key],g=s.groups&&s.groups[gi];if(!g)return false;
 if(outside8({radius8:1.25},x,y,z,size,size,size))return false;
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.wildMotion6,0);
 try{
  gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,size,size,size);gl.uniformMatrix3fv(loc.rotation,false,rotY(angle));
  gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);
  gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,d.rough??1);gl.uniform1f(loc.metallic,d.metal??0);
  s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});
  gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
  for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
  gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);
  stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;
  return true;
 }finally{gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}
}
/* wet gravel bank (Ground083) and mossy bank/floor (Ground037), following the relief */
function bankTex27C(zone){
 const key=zone;if(bankCache27C[key])return bankCache27C[key];
 const st=GEO27C.streams[zone];if(!st)return null;
 const smp=streamSamples27C(zone),uv={inner:2.4,outer:3.6};
 const mk=(from,to,uvDiv)=>{
  const v=[],idx=[];let n=0;
  for(let i=0;i<smp.length-1;i++){
   const [x,z,nx,nz]=smp[i],[x2,z2,nx2,nz2]=smp[i+1];
   const w1=st.w*from(i),w2=st.w*from(i+1),W1=st.w*to(i),W2=st.w*to(i+1);
   const A=[x+nx*w1,z+nz*w1],B=[x+nx*W1,z+nz*W1],C=[x2+nx2*W2,z2+nz2*W2],D=[x2+nx2*w2,z2+nz2*w2];
   const base=n;
   for(const p of [A,B,C,D]){const y=groundY27C(zone,p[0],p[1])+.006;v.push(p[0],y,p[1],0,1,0,p[0]/uvDiv,p[1]/uvDiv,1,0,0,1);n++}
   idx.push(base,base+1,base+2,base,base+2,base+3);
  }
  return {v,idx};
 };
 const out={bed:uploadTex27C(mk(()=>0,i=>1.06,2.2)),inner:uploadTex27C(mk(()=>1.02,i=>1.55,uv.inner)),outer:uploadTex27C(mk(i=>1.45,i=>3.10,uv.outer))};
 bankCache27C[key]=out;return out;
}
function bankDraw27C(zone){
 const b=bankTex27C(zone);if(!b)return;
 let any=false;
 if(ensureProp27C('bed083')){if(drawTexItem27C('bed083',b.bed,0,0,0,'#ffffff'))any=true;if(drawTexItem27C('bed083',b.inner,0,0,0,'#ffffff'))any=true;}
 if(ensureProp27C('floor037')&&drawTexItem27C('floor037',b.outer,0,0,0,'#ffffff'))any=true;
 if(any)propCount27C.bank=1;
}
/* mossy stones, stumps, roots and the CC0 trunk replacing the procedural log */
function propsDetail27C(zone,t){
 if(!propsReady27C()||!gl||previewMode)return;
 const stumps=stoneList27C(zone).filter(o=>o.kind==='stump'),stones=stoneList27C(zone).filter(o=>o.kind==='mrock');
 if(ensureProp27C('rocks')){
  const d=scanData015D4.rocks;let n=0;
  for(const o of stones){const dist27=Math.hypot(o.x-S.x,o.z-S.z);if(dist27>20||n>=(S.quality==='high'?6:4))continue;
   const g=(o.stone||0)%Math.max(1,d.groups.length),spanY=(d.groups[g].span||[1,.5,1])[1];
   if(drawProp27C('rocks',g,o.x,groundY27C(zone,o.x,o.z)+spanY*o.w*.36,o.z,o.w,o.a||0)){n++;propCount27C.rocks++}}
 }
 if(ensureProp27C('stump')){
  const d=scanData015D4.stump,spanY=(d.groups[0].span||[1,.5,1])[1];let n=0;
  for(const o of stumps){if(Math.hypot(o.x-S.x,o.z-S.z)>18||n>=2)continue;
   if(drawProp27C('stump',0,o.x,groundY27C(zone,o.x,o.z)+spanY*.5*.95,o.z,.95,o.a||0)){n++;propCount27C.stump++}}
 }
 if(ensureProp27C('roots')&&['forest','mainland'].includes(zone)){
  const d=scanData015D4.roots;let n=0;
  for(const o of Land.visible(zone,S.x,S.z,9)){
   if(n>=3)break;if(!['pine','tropical','canopy'].includes(o.kind))continue;
   const dist27=Math.hypot(o.x-S.x,o.z-S.z);if(dist27>8||dist27<2.2)continue;
   const g=Math.abs(Math.round(o.x*13+o.z*7))%d.groups.length,spanY=(d.groups[g].span||[1,.1,1])[1];
   const size=1.5+(Math.abs(o.w*10)%5)*.14;
   if(drawProp27C('roots',g,o.x,groundY27C(zone,o.x,o.z)+spanY*size*.5+.02,o.z,size,o.x*.31+o.z*.17)){n++;propCount27C.roots++}}
 }
}

/* Preview / QA hooks: let the test suite frame a fixed camera angle. */
window.setViewYaw27C=v=>{yaw=v};window.viewYaw27C=()=>yaw;
window.sceneryStatus27C=()=>({...scene27C,reefGardens:reefGardens27C('sea').length,streams:Object.keys(GEO27C.streams).length,
 logs:Object.fromEntries(['forest','mainland','town','beach'].map(z=>[z,logList27C(z).length]))});
