/* No.015-D28-F: the selected CC0 models for the Japan edition, with two LOD levels,
   texture/state reuse per model and a fixed per-frame budget.
   The payload (data/models28f.js) is lazy: it loads after first paint and is registered
   through the same scan path the D27-C props use (17-byte vertices + 3 maps). */
let D28F_LOADED = 0, D28F_TRIES = 0, D28F_TICK = 0, D28F_INITS = 0;
const d28fUsed = {}, d28fDraws = {}, d28fTris = {}, d28fEvicted = {evictions: 0};
const K28F = k => 'd28f-' + k;

/* ---------- model catalogue: zone, size class, view range, per-frame cap ---------- */
const D28F_SPEC = {
  azalea:      {parts: ['azalea'],      zones: ['forest', 'town', 'mainland'], h: [.80, 1.25], floor: 'land',  near: 9,  far: 22, max: 3, weight: 3},
  hydrangea:   {parts: ['hydrangea'],   zones: ['forest', 'town'],              h: [.85, 1.20], floor: 'land',  near: 9,  far: 20, max: 2, weight: 2, wet: 7},
  sago:        {parts: ['sago'],        zones: ['town', 'beach'],                h: [1.10, 1.70], floor: 'land', near: 11, far: 26, max: 2, weight: 2},
  fernBush:    {parts: ['fernBush'],    zones: ['forest', 'mainland'],          h: [.45, .85],  floor: 'land',  near: 8,  far: 17, max: 4, weight: 4},
  nettle:      {parts: ['nettle'],      zones: ['forest', 'mainland'],          h: [.45, .80],  floor: 'land',  near: 7,  far: 15, max: 3, weight: 3},
  pineRoots:   {parts: ['pineRoots-a', 'pineRoots-b'], zones: ['beach', 'forest'], h: [.70, 1.20], floor: 'land',
                near: 9, far: 19, max: 2, weight: 2},
  fungusLog:   {parts: ['fungusLog'],   zones: ['forest'],                      h: [.50, .80], floor: 'land', near: 8, far: 18, max: 2, weight: 2},
  shiitake:    {parts: ['shiitake'],    zones: ['forest'],                      h: [.18, .30], floor: 'land', near: 5, far: 11, max: 3, weight: 3, deadwood: 3.2},
  bolete:      {parts: ['bolete'],      zones: ['forest', 'mainland'],          h: [.16, .28], floor: 'land', near: 5, far: 11, max: 2, weight: 2},
  toadstool:   {parts: ['toadstool'],   zones: ['forest'],                      h: [.18, .32], floor: 'land', near: 5, far: 11, max: 2, weight: 2},
  dieffenbachia: {parts: ['dieffenbachia'], zones: ['town'],                    h: [.55, .85], floor: 'land', near: 7, far: 16, max: 2, weight: 2},
  anthurium:   {parts: ['anthurium'],   zones: ['town'],                        h: [.50, .80], floor: 'land', near: 7, far: 16, max: 2, weight: 2},
  daffodil:    {parts: ['daffodil'],    zones: ['forest', 'town'],              h: [.30, .45], floor: 'land', near: 6, far: 12, max: 2, weight: 2},
  scorpion:    {parts: ['scorpion'],    zones: ['forest'],                      h: [.12, .18], floor: 'land', near: 4, far: 8,  max: 1, weight: 1, motion: 6},
  orbWeaver:   {parts: ['orbWeaver'],   zones: ['forest', 'mainland'],          h: [.10, .15], floor: 'land', near: 4, far: 8,  max: 1, weight: 1},
  coconutCrab: {parts: ['coconutCrab'], zones: ['beach'],                       h: [.35, .55], floor: 'land', near: 6, far: 13, max: 1, weight: 1, motion: 6},
  urchin:      {parts: ['urchin'],      zones: ['sea', 'beach'],                h: [.22, .38], floor: 'water', near: 6, far: 13, max: 3, weight: 3, pool: 1},
  jellyfish:   {parts: ['jellyfish'],   zones: ['sea', 'reef'],                 h: [.45, .75], floor: 'float', near: 9, far: 20, max: 2, weight: 2, alpha: .82, motion: 2},
  barracuda:   {parts: ['barracuda'],   zones: ['sea', 'reef'],                 h: [.85, 1.25], floor: 'swim', near: 12, far: 26, max: 1, weight: 2, swim: .55},
  staghorn:    {parts: ['staghorn'],    zones: ['sea', 'reef'],                 h: [.55, .95], floor: 'reef', near: 10, far: 22, max: 3, weight: 3},
  elkhorn:     {parts: ['elkhorn'],     zones: ['sea', 'reef'],                 h: [.55, 1.00], floor: 'reef', near: 10, far: 22, max: 3, weight: 3},
  tableCoral:  {parts: ['tableCoral'],  zones: ['sea', 'reef'],                 h: [.50, .90], floor: 'reef', near: 10, far: 22, max: 2, weight: 2},
  anemone:     {parts: ['anemone'],     zones: ['sea', 'reef'],                 h: [.30, .55], floor: 'reef', near: 7, far: 15, max: 2, weight: 2, motion: 1}
};
const D28F_LAND = ['forest', 'mainland', 'town', 'beach'];
const D28F_SEA = ['sea', 'reef'];

function d28fReady() { return typeof scanData015D4 !== 'undefined' && !!scanData015D4[K28F('azalea')]; }
function d28fLoad() {
  const s = document.createElement('script'); s.src = 'data/models28f.js'; s.async = false;
  s.onload = () => { D28F_LOADED = Date.now(); bound = null; };
  s.onerror = () => { if (++D28F_TRIES < 4) setTimeout(d28fLoad, 2600); };
  document.body.appendChild(s);
}
/* No.015-D28-F (Build 5): keep the payload out of the boot window.
   The field's own deferred data (D26 queue) and its first frames own the main thread;
   the CC0 models are scenery, so they wait for a quiet, visible, menu-closed moment.
   What is drawn does not change — only when the payload is fetched and bound. */
let D28F_WAIT = null;
function d28fQuiet() {
  if (D28F_LOADED) return false;
  if (document.hidden || previewMode || !gl) return false;
  if (typeof busy !== 'undefined' && busy) return false;
  if (typeof $ === 'function' && $('quickMenu') && !$('quickMenu').hidden) return false;
  if (typeof d26Pending !== 'undefined' && (d26Pending.length > 0 || d26Busy)) return false;
  return true;
}
function d28fWaitForQuiet() {
  clearTimeout(D28F_WAIT);
  D28F_WAIT = setTimeout(() => {
    if (D28F_LOADED) return;
    if (!d28fQuiet()) return d28fWaitForQuiet();
    const go = () => { if (D28F_LOADED) return; if (!d28fQuiet()) return d28fWaitForQuiet(); d28fLoad(); };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, {timeout: 3000});
    else setTimeout(go, 400);
  }, 1200);
}
window.addEventListener('load', () => d28fWaitForQuiet());

/* ---------- placement plans: deterministic, one per zone, cached ---------- */
const d28fPlan = {};
function d28fWet(zone, x, z) {
  if (water27C(zone, x, z)) return true;
  for (let i = 0; i < 8; i++) {
    const a = i * .785, r = 2.6 + (i % 2) * 1.6;
    if (water27C(zone, x + Math.cos(a) * r, z + Math.sin(a) * r)) return true;
  }
  return false;
}
function d28fDeadwood(zone, x, z) {
  return logList27C(zone).some(l => Math.hypot(l.x - x, l.z - z) < 3.4) ||
    stoneList27C(zone).some(o => o.kind === 'stump' && Math.hypot(o.x - x, o.z - z) < 3.0);
}
function d28fFree(zone, x, z) {
  if (water27C(zone, x, z) || Land.hit(zone, x, z) || Land.path(zone, x, z)) return false;
  if (Math.hypot(x - 5.5, z - 5.5) < 4.5) return false;
  if (fieldEntriesD18(zone).some(e => Math.hypot(e.x - x, e.z - z) < 1.5)) return false;
  return true;
}
function planLand28F(zone) {
  const list = [], specs = Object.keys(D28F_SPEC).filter(k => D28F_SPEC[k].zones.includes(zone) && D28F_SPEC[k].floor === 'land' && k !== 'scorpion'), E = fieldSizeD26(zone);
  const step = 6;
  for (let ix = 0; ix < Math.ceil(E / step); ix++) for (let iz = 0; iz < Math.ceil(E / step); iz++) {
    const seed = ix * 7919 + iz * 104729 + zone.length * 37;
    const x = ix * step + step * (.12 + .76 * rnd013(seed)), z = iz * step + step * (.12 + .76 * rnd013(seed + 11));
    if (x < 1.2 || z < 1.2 || x > E - 2 || z > E - 2) continue;
    if (!d28fFree(zone, x, z)) continue;
    const want = [];
    for (const k of specs) {
      const s = D28F_SPEC[k];
      if (s.wet && !d28fWet(zone, x, z)) continue;
      if (s.deadwood && !d28fDeadwood(zone, x, z)) continue;
      if (k.startsWith('shiitake') && d28fWet(zone, x, z)) continue;
      want.push([k, s.weight]);
    }
    if (!want.length) continue;
    const total = want.reduce((a, b) => a + b[1], 0);
    let pick = rnd013(seed + 53) * total, key = want[0][0];
    for (const [k, w] of want) { pick -= w; if (pick <= 0) { key = k; break; } }
    const s = D28F_SPEC[key], h = s.h[0] + (s.h[1] - s.h[0]) * rnd013(seed + 97);
    list.push({bundle: key, x, z, h, a: rnd013(seed + 149) * 6.283, near: s.near, far: s.far, max: s.max,
      motion: s.motion || 0, alpha: s.alpha || 1, floor: 'land'});
  }
  // tide pools keep a sea urchin and a cone shell of their own
  if (zone === 'beach') for (const q of GEO27C.pools || []) {
    const s = D28F_SPEC.urchin, a = (q.x * 7 + q.z * 11) % 6.283;
    list.push({bundle: 'urchin', x: q.x + Math.cos(a) * q.r * .45, z: q.z + Math.sin(a) * q.r * .45,
      h: .22, a: a * 1.7, near: s.near, far: s.far, max: 1, motion: 0, alpha: 1, floor: 'pool'});
  }
  return list;
}
function planSea28F(zone) {
  const list = [], obs = (Ocean.obstacles || []).slice();
  // coral gardens: three heads per reef obstacle, further out than the D27-C procedural ring
  for (const o of obs) {
    const seed = Math.round(o.x * 13 + o.z * 29);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + seed * .37, r = 2.6 + ((seed + i * 7) % 3) * 1.1;
      const x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r;
      const key = i === 1 ? 'tableCoral' : (seed + i) % 2 ? 'staghorn' : 'elkhorn';
      const s = D28F_SPEC[key], h = s.h[0] + (s.h[1] - s.h[0]) * rnd013(seed + i * 17);
      list.push({bundle: key, x, z, h, a: seed * .31 + i, near: s.near, far: s.far, max: s.max, floor: 'reef', motion: 0, alpha: 1});
    }
    if (seed % 3 === 0) {
      const x = o.x + Math.cos(seed * .7) * 4.2, z = o.z + Math.sin(seed * .7) * 4.2, s = D28F_SPEC.anemone;
      list.push({bundle: 'anemone', x, z, h: s.h[0] + .12, a: seed * .17, near: s.near, far: s.far, max: s.max, floor: 'reef', motion: 1, alpha: 1});
    }
  }
  // open water: jellyfish and one barracuda per few cells (kept inside the playable field)
  const E = fieldSizeD26(zone) - 3;
  for (let ix = 0; ix < 9; ix++) for (let iz = 0; iz < 9; iz++) {
    const seed = ix * 6151 + iz * 4099;
    const x = Math.min(E, 6 + ix * (E - 8) / 9 + rnd013(seed) * 4), z = Math.min(E, 6 + iz * (E - 8) / 9 + rnd013(seed + 7) * 4);
    if ((seed + zone.length) % 11 === 0) {
      const s = D28F_SPEC.barracuda;
      list.push({bundle: 'barracuda', x, z, h: s.h[0] + .2, a: rnd013(seed + 23) * 6.283, near: s.near, far: s.far, max: s.max, floor: 'swim', motion: 0, alpha: 1, swim: .55, phase: rnd013(seed + 31) * 6.283});
    } else if ((seed + zone.length) % 7 === 0) {
      const s = D28F_SPEC.jellyfish;
      list.push({bundle: 'jellyfish', x, z, h: s.h[0] + .1, a: rnd013(seed + 41) * 6.283, near: s.near, far: s.far, max: s.max, floor: 'float', motion: 2, alpha: .82, phase: rnd013(seed + 43) * 6.283});
    } else if ((seed + zone.length) % 5 === 0) {
      const s = D28F_SPEC.urchin;
      list.push({bundle: 'urchin', x, z, h: s.h[0] + .08, a: rnd013(seed + 59) * 6.283, near: s.near, far: s.far, max: s.max, floor: 'sand', motion: 0, alpha: 1});
    }
  }
  // keep every sea placement inside the playable field
  const lim = fieldSizeD26(zone) - 3;
  for (const p of list) { p.x = Math.max(3, Math.min(lim, p.x)); p.z = Math.max(3, Math.min(lim, p.z)); }
  return list;
}
function plan28F(zone) {
  if (d28fPlan[zone]) return d28fPlan[zone];
  let list = [];
  if (D28F_LAND.includes(zone)) list = planLand28F(zone);
  else if (D28F_SEA.includes(zone)) list = planSea28F(zone);
  return (d28fPlan[zone] = list);
}

/* ---------- residency: keep the models a zone needs, evict the least recently used ---------- */
/* D28-G: strict GPU residency, including pending uploads. */
function d28fMipEligible28G(name,w,h){
 const pot=n=>Number.isInteger(n)&&n>0&&n<=16384&&(n&(n-1))===0;
 return name.startsWith('d28f-')&&pot(w)&&pot(h);
}
const d28fPinned28G=new Set();
function d28fCap(){return S.quality==='low'?0:S.quality==='high'?9:5}
function d28fLive28G(){return Object.keys(scans015D4).filter(k=>k.startsWith('d28f-'))}
function d28fRelease28G(k){
 const v=scans015D4[k];if(!v)return;
 for(const g of v.groups){gl.deleteBuffer(g.vb);gl.deleteBuffer(g.eb)}
 for(const tx of v.textures)if(tx)gl.deleteTexture(tx);
 delete scans015D4[k];delete d28fUsed[k];d28fEvicted.evictions++;bound=null;
}
function d28fTrim28G(limit,protectedKeys=d28fPinned28G){
 let live=d28fLive28G();
 while(live.length>limit){
  const victim=live.filter(k=>!protectedKeys.has(k)).sort((a,b)=>(d28fUsed[a]||0)-(d28fUsed[b]||0))[0];
  if(!victim)return false;
  d28fRelease28G(victim);live=d28fLive28G();
 }
 return true;
}
function ensureModel28F(key,protectedKeys=d28fPinned28G){
 const k=K28F(key);d28fUsed[k]=++D28F_TICK;
 if(scans015D4[k])return !!scans015D4[k].ready;
 if(!scanData015D4[k]||D28F_INITS>=1||document.hidden||d28fCap()===0)return false;
 if(typeof busy!=='undefined'&&busy)return false;
 if(typeof $==='function'&&$('quickMenu')&&!$('quickMenu').hidden)return false;
 if(!d28fTrim28G(d28fCap()-1,protectedKeys))return false;
 D28F_INITS++;initScans015D4([k]);return !!scans015D4[k]?.ready;
}
function d28fPrepare28G(bundle){
 const parts=D28F_SPEC[bundle].parts,protect=new Set([...d28fPinned28G,...parts.map(K28F)]);
 let ready=true;
 for(const p of parts)if(!ensureModel28F(p,protect))ready=false;
 for(const p of parts)if(scans015D4[K28F(p)])d28fPinned28G.add(K28F(p));
 // Never render incomplete multi-material geometry.
 return ready&&parts.every(p=>scans015D4[K28F(p)]?.ready)?parts:[];
}
function d28fBindTextures(key) {
  const s = scans015D4[K28F(key)];
  if (!s) return false;
  let ok = true;
  s.textures.forEach((t, i) => { if (t) { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); } else ok = false; });
  return ok;
}
function d28fLodGroups(d, lod) {
  const n0 = (d.lods && d.lods[0]) || d.groups.length, n1 = (d.lods && d.lods[1]) || 0;
  if (lod === 0 || !n1) return [0, n0];
  return [n0, n0 + n1];
}

/* ---------- one model, many instances: texture bind once, geometry reused ---------- */
function drawBundle28F(bundle,items,t){
 const visible=items.map(it=>({...it,y:d28fY(it,t)})).filter(it=>!outside8({radius8:1.4},it.x,it.y,it.z,it.h,it.h,it.h));
 if(!visible.length)return 0;
 const parts=d28fPrepare28G(bundle);if(!parts.length)return 0;
 const alpha=visible[0].alpha||1,translucent=alpha<.99;
 if(translucent)visible.sort((a,b)=>b.dist-a.dist);
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);gl.uniform1f(loc.surfaceD,0);gl.uniform3f(loc.color,1,1,1);
 const drawn=new Set();
 try{
  if(translucent){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
  gl.uniform1f(loc.alpha7,alpha);
  const sortedParts=parts.slice().sort((a,b)=>Number(scanData015D4[K28F(a)].alphaMode==='BLEND')-Number(scanData015D4[K28F(b)].alphaMode==='BLEND'));
  for(const p of sortedParts){
   const s=scans015D4[K28F(p)],d=scanData015D4[K28F(p)];
   const leafBlend=d.alphaMode==='BLEND',leafMask=!leafBlend&&d.alphaCut>0;
   gl.uniform1f(loc.leafAlphaH,leafBlend?2:leafMask?1:0);
   if(leafBlend||translucent){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.depthMask(true);gl.disable(gl.BLEND)}
   if(!d28fBindTextures(p))continue;
   gl.uniform1f(loc.roughness,d.rough??1);gl.uniform1f(loc.metallic,d.metal??0);gl.uniform1f(loc.alphaCut,leafBlend?0:d.alphaCut||0);
   for(const it of (leafBlend?visible.slice().sort((a,b)=>b.dist-a.dist):visible)){
    gl.uniform1f(loc.wildMotion6,it.motion||0);gl.uniform3f(loc.pos,it.x,it.y,it.z);gl.uniform3f(loc.sz,it.h,it.h,it.h);gl.uniformMatrix3fv(loc.rotation,false,rotY(it.a));
    const [g0,g1]=d28fLodGroups(d,it.dist<=it.near?0:1);
    for(let gi=g0;gi<g1;gi++){
     const g=s.groups[gi];if(!g)continue;
     gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
     for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
     gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;d28fTris[bundle]=(d28fTris[bundle]||0)+g.count/3;drawn.add(it);
    }
   }
  }
 }finally{
  gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(loc.leafAlphaH,0);
  gl.uniform1f(loc.alphaCut,0);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.wildMotion6,0);
  gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;
 }
 if(drawn.size)d28fDraws[bundle]=(d28fDraws[bundle]||0)+drawn.size;
 return drawn.size;
}
/* height above the local ground/sea floor; floating and swimming items keep a fixed depth */
function d28fY(it, t) {
  if (it.floor === 'land' || it.floor === 'pool') {
    const d = scanData015D4[K28F(D28F_SPEC[it.bundle].parts[0])];
    const bs = (d && d.bspan) || [1, 1, 1];
    return groundY27C(S.zone, it.x, it.z) + bs[1] * it.h * .5 + (it.floor === 'pool' ? .01 : 0);
  }
  const floor = Ocean.creatureY({id: 'star', x: it.x, z: it.z});
  if (it.floor === 'reef' || it.floor === 'sand') return floor * .45 + it.h * .12;
  if (it.floor === 'float') return floor * .55 + .55 + .06 * Math.sin(t * .0011 + (it.phase || 0));
  if (it.floor === 'swim') return floor * .6 + .45;
  return floor * .4;
}
/* D28-G: bounded background swimming/drifting, no curriculum changes. */
function d28fPose28G(p,zone,t){
 if(p.floor!=='swim'&&p.floor!=='float')return p;
 const a=t*.001*(p.floor==='swim'?.45:.22)+(p.phase||0),r=p.floor==='swim'?Math.min(.55,p.swim||.55):.22;
 const x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,lim=fieldSizeD26(zone)-1.2;
 if(x<1.2||z<1.2||x>lim||z>lim||Ocean.hit(x,z,d28fY(p,t)))return p;
 return {...p,x,z,a:p.floor==='swim'?Math.atan2(-Math.sin(a),Math.cos(a)):p.a};
}
function d28fBuckets28G(plan,zone,t){
 const buckets=new Map(),high=S.quality==='high';
 for(const original of plan){
  const p=d28fPose28G(original,zone,t),dist=Math.hypot(p.x-S.x,p.z-S.z);
  if(dist>p.far*(high?1:.75)||outside8({radius8:1.4},p.x,d28fY(p,t),p.z,p.h,p.h,p.h))continue;
  if(!buckets.has(p.bundle))buckets.set(p.bundle,[]);
  buckets.get(p.bundle).push({...p,dist});
 }
 return [...buckets.entries()].map(([bundle,items])=>[bundle,items.sort((a,b)=>a.dist-b.dist).slice(0,D28F_SPEC[bundle].max)]).sort((a,b)=>a[1][0].dist-b[1][0].dist||a[0].localeCompare(b[0]));
}
function modelsD28F(zone,t){
 if(!gl||previewMode||!d28fReady())return;
 D28F_INITS=0;d28fPinned28G.clear();d28fTrim28G(d28fCap());
 if(S.quality==='low')return;
 const selected=d28fBuckets28G(plan28F(zone),zone,t).slice(0,S.quality==='high'?6:4);
 // Reserve nearby bundles in distance order before the opaque/translucent passes.
 for(const [bundle] of selected)d28fPrepare28G(bundle);
 for(const [bundle,items] of selected.filter(x=>(x[1][0].alpha||1)>=.99))drawBundle28F(bundle,items,t);
 for(const [bundle,items] of selected.filter(x=>(x[1][0].alpha||1)<.99).sort((a,b)=>b[1][0].dist-a[1][0].dist))drawBundle28F(bundle,items,t);
 showcase28F(t);
}

window.d28fStatus = () => ({
  loaded: !!D28F_LOADED, tries: D28F_TRIES, ready: d28fReady(),
  resident: Object.keys(scans015D4).filter(k => k.startsWith('d28f-')),
  plan: Object.fromEntries(Object.keys(d28fPlan).map(z => [z, d28fPlan[z].length])),
  draws: {...d28fDraws}, tris: {...d28fTris}, evictions: d28fEvicted.evictions,
  models: typeof scanData015D4 === 'undefined' ? 0 : Object.keys(scanData015D4).filter(k => k.startsWith('d28f-')).length,
  lods: typeof scanData015D4 === 'undefined' ? {} : Object.fromEntries(Object.keys(scanData015D4).filter(k => k.startsWith('d28f-')).map(k => [k.slice(5), {
    lods: scanData015D4[k].lods, alphaCut: scanData015D4[k].alphaCut, tri: scanData015D4[k].tri,
    bspan: scanData015D4[k].bspan, bundle: scanData015D4[k].bundle,
    lodTri: [0, 1].map(l => scanData015D4[k].groups.filter(g => g.lod === l).reduce((a, g) => a + g.tri, 0)),
    groups: scanData015D4[k].groups.length}]))
});
window.d28fPlan28F = z => plan28F(z);
window.d28fBundles = () => Object.keys(D28F_SPEC);
window.sceneReset28F = () => { for (const k in d28fDraws) delete d28fDraws[k]; for (const k in d28fTris) delete d28fTris[k]; };

/* QA hook: keep one bundle drawn a fixed distance in front of the camera at a chosen size.
   Used by the D28-F capture script and the test suite; the game loop never sets it. */
let d28fShow = null;
window.d28fShowcase = (bundle, size, dist) => {
  if (!D28F_SPEC[bundle]) return false;
  d28fShow = {bundle, size: size || 1, dist: dist || 3.2};
  return true;
};
window.d28fShowcaseOff = () => { d28fShow = null; };
function showcase28F(t) {
  if (!d28fShow || !gl || !d28fReady()) return;
  const a = typeof viewYaw27C === 'function' ? viewYaw27C() : 0;
  const it = {bundle: d28fShow.bundle, x: S.x - Math.sin(a) * d28fShow.dist, z: S.z - Math.cos(a) * d28fShow.dist,
    h: d28fShow.size, a: 0, near: 99, far: 999, max: 1, motion: 0, alpha: 1, floor: 'land', dist: 1};
  drawBundle28F(d28fShow.bundle, [it], t);
}
