#!/usr/bin/env python3
"""No.015-D28-J patch: high-detail island tree + jacaranda with repaired leaf alpha.

* adds the models28j bridge (same scan path as the D28-F payload),
* adds an own-budget renderer for the two trees (never counted in the D28-F
  residency cap; two trees = 6 parts, ~2 MB GPU),
* alpha-tests the leaf material (the GLB declared BLEND but shipped an RGB JPEG),
* winds the canopy through the existing windD uniform and motion mode 4.8,
* stops the old D22-I island tree from drawing (its leaf atlas has no alpha).

    python3 patches/no015-d28j/apply_d28j_trees.py [release_dir]
"""
import pathlib
import sys

REL = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d27-c')
EDITIONS = ['japan/web', 'development/web', 'japan/ios/DokuDoc/Web']

TREE_BLOCK = r"""
/* D28-J: island tree and jacaranda (user-supplied CC0 models, 512 px source).
   The GLBs declared their leaf material BLEND but shipped an RGB JPEG base colour,
   so every leaf card drew as an opaque rectangle. The D28-J payload carries a rebuilt
   alpha channel (background flooded out, colour un-multiplied) and is alpha-tested
   here. Own residency: the two trees are six parts and stay out of the D28-F cap. */
const D28J_PARTS={islandTree:['d28j-islandTree-body','d28j-islandTree-branches','d28j-islandTree-leaves'],
 jacaranda:['d28j-jacaranda-trunk','d28j-jacaranda-branches','d28j-jacaranda-leaves']};
let D28J_LOADED=0,D28J_TRIES=0,treeDrawJ=0,treesDrawnJ={};
function d28jReady(){return typeof scanData015D4!=='undefined'&&!!scanData015D4['d28j-islandTree-leaves']}
function d28jLoad(){
 if(D28J_LOADED)return;
 const s=document.createElement('script');s.src='data/models28j.js';s.async=false;
 s.onload=()=>{D28J_LOADED=Date.now();bound=null};
 s.onerror=()=>{if(++D28J_TRIES<3)setTimeout(d28jLoad,3200)};
 document.body.appendChild(s);
}
function d28jQuiet(){
 if(D28J_LOADED||document.hidden||previewMode||!gl)return false;
 if(typeof busy!=='undefined'&&busy)return false;
 if(typeof $==='function'&&$('quickMenu')&&!$('quickMenu').hidden)return false;
 if(typeof d26Pending!=='undefined'&&(d26Pending.length>0||d26Busy))return false;
 if(typeof D28F_LOADED!=='undefined'&&!D28F_LOADED)return false;
 return true;
}
function d28jWait(){setTimeout(()=>{if(D28J_LOADED)return;if(!d28jQuiet())return d28jWait();d28jLoad()},2600)}
window.addEventListener('load',d28jWait);
/* deterministic tree spots: on open ground, off the paths, away from the spawn */
const treePlanJ={};
function treesPlanJ(zone){
 if(treePlanJ[zone])return treePlanJ[zone];
 let out=[];
 if(zone==='forest'){
  const wants=[['islandTree',11,8,5.4],['jacaranda',18,13,6.5],['islandTree',25,7,5.8]];
  for(const [b,x,z,h] of wants)out.push({bundle:b,x,z,h});
 }else if(zone==='town'){out.push({bundle:'jacaranda',x:11,z:12,h:6.2})}
 else if(zone==='asia_southeast'){out.push({bundle:'islandTree',x:14,z:10,h:5.6})}
 for(const o of out){
  let best=null,bd=1e9;
  for(let r=0;r<=6&&!best;r+=1.5)for(let a=0;a<12;a++){
   const x=o.x+Math.cos(a*.5236)*r,z=o.z+Math.sin(a*.5236)*r;
   if(d28fFree(zone,x,z)){const d=Math.hypot(x-o.x,z-o.z);if(d<bd){bd=d;best=[x,z]}}
  }
  if(best){o.x=best[0];o.z=best[1];o.a=(o.x*1.7+o.z*.9)%6.283}else o.skip=true;
 }
 return (treePlanJ[zone]=out.filter(o=>!o.skip));
}
function ensureTreeJ(bundle,t){
 const parts=D28J_PARTS[bundle],now=performance.now();
 if(!parts.every(k=>scanData015D4[k]))return false;
 if(!parts.every(k=>scans015D4[k]?.ready)){
  if(t-(treesDrawnJ.uploadAt||0)>900){treesDrawnJ.uploadAt=t;const next=parts.find(k=>!scans015D4[k]);if(next)initScans015D4([next])}
  return false;
 }
 return true;
}
let treeShowJ=null;
window.treeShowcaseJ=(bundle,size,dist)=>{if(!D28J_PARTS[bundle])return false;treeShowJ={bundle,size:size||3,dist:dist||6};return true};
window.treeShowcaseOffJ=()=>{treeShowJ=null};
function treeItemsJ(zone){
 if(!treeShowJ)return treesPlanJ(zone);
 const a=typeof viewYaw27C==='function'?viewYaw27C():0;
 return [{bundle:treeShowJ.bundle,x:S.x-Math.sin(a)*treeShowJ.dist,z:S.z-Math.cos(a)*treeShowJ.dist,h:treeShowJ.size,a:0,dist:1}];
}
function drawTreesJ(zone,t){
 if(!gl||previewMode||S.quality==='low'||!d28jReady())return 0;
 let drawn=0;
 for(const it of treeItemsJ(zone)){
  const dist=Math.hypot(it.x-S.x,it.z-S.z);
  if(dist>34)continue;
  if(!ensureTreeJ(it.bundle,t))continue;
  const parts=D28J_PARTS[it.bundle];
  const lod=dist<=16?0:1;
  // the payload is centred on its bounding box, so lift the tree by half its height
  const bs=(scanData015D4[parts[0]]&&scanData015D4[parts[0]].bspan)||[1,1,1];
  const y=groundY27C(zone,it.x,it.z)+bs[1]*it.h*.5+.01;
  gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.rockMix,0);
  gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.roughness,1);gl.uniform1f(loc.metallic,0);
  gl.uniform3f(loc.pos,it.x,y,it.z);gl.uniform3f(loc.sz,it.h,it.h,it.h);
  gl.uniformMatrix3fv(loc.rotation,false,rotY(it.a));
  gl.uniform1f(loc.windD,.05);gl.uniform1f(loc.wildMotion6,4.8);
  try{
   for(const p of parts){
    const s=scans015D4[p],d=scanData015D4[p],leaf=d.leaf===true;
    gl.uniform1f(loc.surfaceD,leaf?2:0);
    gl.uniform1f(loc.leafAlphaH,leaf?2:0);gl.uniform1f(loc.alphaCut,0);
    if(leaf){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
    else{gl.depthMask(true);gl.disable(gl.BLEND)}
    s.textures.forEach((tx,i)=>{if(!tx)return;gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tx)});
    const n0=lod===0?0:(d.lods&&d.lods[0])||d.groups.length,n1=lod===0?((d.lods&&d.lods[0])||d.groups.length):d.groups.length;
    for(let gi=n0;gi<n1;gi++){
     const g=s.groups[gi];if(!g)continue;
     gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
     for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
     gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);
     stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;treeDrawJ++;
    }
   }
   drawn++;treesDrawnJ[it.bundle]=(treesDrawnJ[it.bundle]||0)+1;
  }finally{
   gl.depthMask(true);gl.disable(gl.BLEND);
   gl.uniform1f(loc.leafAlphaH,0);gl.uniform1f(loc.alphaCut,0);gl.uniform1f(loc.surfaceD,0);
   gl.uniform1f(loc.windD,0);gl.uniform1f(loc.wildMotion6,0);gl.uniform1f(loc.scan4,0);
   gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);
   gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);
   gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;
  }
 }
 return drawn;
}
window.treesStatusJ=()=>({loaded:!!D28J_LOADED,tries:D28J_TRIES,draws:treeDrawJ,
 ready:Object.fromEntries(Object.entries(D28J_PARTS).map(([b,ps])=>[b,ps.map(p=>({part:p,data:!!scanData015D4[p],ready:!!scans015D4[p]?.ready,error:scans015D4[p]?.error||null}))])),
 spots:Object.fromEntries(Object.keys(treePlanJ).map(z=>[z,treesPlanJ(z).map(o=>o.bundle+'@'+o.x+','+o.z)])),
 alphaMode:'BLEND',alphaCut:0,windD:.05,motion:4.8});
"""


def patch(path):
    s = path.read_text(encoding='utf-8')
    if 'D28-J: island tree and jacaranda' in s:
        print('already patched', path)
        return
    # 1. payload bridge
    old = " models28f:v=>{Object.assign(scanData015D4,Object.fromEntries(Object.entries(v).map(([k,d])=>['d28f-'+k,d])));bound=null},"
    assert s.count(old) == 1, path
    s = s.replace(old, old + "\n models28j:v=>{Object.assign(scanData015D4,Object.fromEntries(Object.entries(v).map(([k,d])=>['d28j-'+k,d])));bound=null},")

    # 2. mipmaps for the tree payload (alpha cut-out needs them; POT textures only)
    old_mip = "return name.startsWith('d28f-')&&pot(w)&&pot(h);"
    assert s.count(old_mip) == 1
    s = s.replace(old_mip, "return (name.startsWith('d28f-')||name.startsWith('d28j-'))&&pot(w)&&pot(h);")

    # 3. the tree renderer, right after the old island-tree diagnostics
    anchor = 'const natureZonesG=new Set('
    assert s.count(anchor) == 1
    s = s.replace(anchor, TREE_BLOCK + '\n' + anchor)

    # 4. draw the trees after the D28-F bundles (alpha test last)
    old_show = '\n showcase28F(t);\n}'
    assert s.count(old_show) == 1
    s = s.replace(old_show, '\n drawTreesJ(zone,t);\n showcase28F(t);\n}')

    # 5. the D22-I tree has no alpha in its atlas: the D28-J tree replaces it
    old_tree = "function drawIslandTreeI(x,z,H,angle){\n if(!gl||previewMode"
    assert s.count(old_tree) == 1
    s = s.replace(old_tree, "function drawIslandTreeI(x,z,H,angle){\n // D28-J: superseded by drawTreesJ (the D22-I leaf atlas has no alpha channel).\n if(true)return false;\n if(!gl||previewMode")
    path.write_text(s, encoding='utf-8')
    print('patched', path)


for ed in EDITIONS:
    patch(REL / ed / 'app' / 'render.js')
