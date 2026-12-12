#!/usr/bin/env python3
"""No.015-D28-J patch: skinned barracuda in the sea.

* payload bridge for data/barracuda28j.js,
* two extra vertex attributes (joints / weights) and a 5-bone uniform array in the
  shared shader, gated by skinD so every other draw path is untouched,
* per-frame bone matrices computed on the CPU from the supplied 49-key, 2 s loop,
* the static D28-F barracuda bundle is no longer placed; the skinned one takes its
  spots (LOD0 18,762 tri near, LOD1 6,000 tri far).

    python3 patches/no015-d28j/apply_d28j_barracuda.py [release_dir]
"""
import pathlib
import sys

REL = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d27-c')
EDITIONS = ['japan/web', 'development/web', 'japan/ios/DokuDoc/Web']

BLOCK = r"""
/* D28-J: rigged barracuda. 5 joints, 4 animated joints, 49 keyframes over a 2 s loop,
   skinned in the vertex shader with five bone matrices (CPU-computed, two float
   arrays per frame). The static D28-F barracuda is replaced by this one in the sea. */
let BARRA28J=null,barraState='idle',barraTries=0,barraGpu=null,barraDraws=0,barraTri=0;
const BARRA_JOINTS=5;
function barraIdentity(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
function barraMul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
function barraUpload(){
 if(!gl||!BARRA28J||barraGpu)return !!barraGpu;
 const d=BARRA28J,gpu={groups:[],tex:[],ib:[]};
 for(const g of d.groups){
  const bytes=atob(g.v),raw=new Uint8Array(bytes.length);
  for(let i=0;i<bytes.length;i++)raw[i]=bytes.charCodeAt(i);
  const dv=new DataView(raw.buffer),f=new Float32Array(g.vertices*20);
  for(let i=0;i<g.vertices;i++){
   const o=i*25,k=i*20;
   f[k]=dv.getInt16(o,true)/32760;f[k+1]=dv.getInt16(o+2,true)/32760;f[k+2]=dv.getInt16(o+4,true)/32760;
   f[k+3]=dv.getInt8(o+6)/127;f[k+4]=dv.getInt8(o+7)/127;f[k+5]=dv.getInt8(o+8)/127;
   f[k+6]=dv.getUint16(o+13,true)/65535;f[k+7]=dv.getUint16(o+15,true)/65535;
   f[k+8]=dv.getInt8(o+9)/127;f[k+9]=dv.getInt8(o+10)/127;f[k+10]=dv.getInt8(o+11)/127;f[k+11]=dv.getInt8(o+12)/127;
   f[k+12]=dv.getUint8(o+17);f[k+13]=dv.getUint8(o+18);f[k+14]=dv.getUint8(o+19);f[k+15]=dv.getUint8(o+20);
   f[k+16]=dv.getUint8(o+21)/255;f[k+17]=dv.getUint8(o+22)/255;f[k+18]=dv.getUint8(o+23)/255;f[k+19]=dv.getUint8(o+24)/255;
  }
  const ib=atob(g.i),idx=new Uint16Array(ib.length/2);
  for(let i=0;i<idx.length;i++)idx[i]=ib.charCodeAt(2*i)|(ib.charCodeAt(2*i+1)<<8);
  const vb=gl.createBuffer(),eb=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
  gpu.groups.push({vb,eb,count:idx.length,lod:g.lod});
 }
 d.maps.forEach(src=>{const tx=gl.createTexture();const img=new Image();
  img.onload=()=>{try{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  }catch(e){barraGpu.error=String(e)}finally{gl&&gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl&&gl.activeTexture(gl.TEXTURE0)}};
  img.onerror=()=>{gpu.error='texture decode'};img.src='data:'+(d.mime||'image/jpeg')+';base64,'+src;gpu.tex.push(tx)});
 for(let k=0;k<BARRA_JOINTS;k++){const m=barraIdentity();m[12]=-d.joints[k*3];m[13]=-d.joints[k*3+1];m[14]=-d.joints[k*3+2];gpu.ib.push(m)}
 barraGpu=gpu;return true;
}
function barraLoad(){
 if(BARRA28J||barraState==='loading')return;
 if(typeof document==='undefined'||!document.createElement)return;
 barraState='loading';
 const s=document.createElement('script');s.src='data/barracuda28j.js';s.async=false;
 s.onload=()=>{barraState=BARRA28J?'ready':'failed';bound=null};
 s.onerror=()=>{barraState='failed';if(++barraTries<3)setTimeout(barraLoad,3200)};
 document.body.appendChild(s);
}
window.addEventListener('load',()=>setTimeout(barraLoad,3400));
/* bone matrices for the swim loop: 5 joints chained along the body, 4 of them animated */
function barraBones(t,phase){
 const d=BARRA28J,frames=d.keys,frame=((t*0.0005+phase)%1)*frames;
 const i0=Math.floor(frame)%frames,i1=(i0+1)%frames,f=frame-Math.floor(frame);
 const out=new Float32Array(80);
 let world=barraIdentity();
 for(let k=0;k<BARRA_JOINTS;k++){
  const local=barraIdentity();local[14]=d.restLocal[k];
  if(k>0){
   const tr=d.tracks[k-1];
   const y0=tr[i0*4+1],y1=tr[i1*4+1];
   const a0=2*Math.asin(Math.max(-1,Math.min(1,y0))),a1=2*Math.asin(Math.max(-1,Math.min(1,y1)));
   const ang=a0+(a1-a0)*f,c=Math.cos(ang),s=Math.sin(ang);
   local[0]=c;local[2]=-s;local[8]=s;local[10]=c;
  }
  world=barraMul(world,local);
  const bm=barraMul(world,barraGpu.ib[k]);
  for(let j=0;j<16;j++)out[k*16+j]=bm[j];
 }
 return out;
}
let barraShowJ=null;
window.barracudaShowcaseJ=(size,dist)=>{barraShowJ={size:size||1.2,dist:dist||3};return true};
window.barracudaShowcaseOffJ=()=>{barraShowJ=null};
function drawBarracudaJ(zone,t){
 if(!gl||previewMode||S.quality==='low'||!BARRA28J||!barraUpload())return 0;
 let items;
 if(barraShowJ){
  const a=typeof viewYaw27C==='function'?viewYaw27C():0;
  items=[{x:S.x-Math.sin(a)*barraShowJ.dist,z:S.z-Math.cos(a)*barraShowJ.dist,h:barraShowJ.size,a:0,dist:0,near:9,phase:0,floor:'swim'}];
 }else{
  const list=d28fBuckets28G(plan28F(zone),zone,t).filter(([b])=>b==='barracuda');
  if(!list.length)return 0;
  items=list[0][1];
 }
 const d=BARRA28J;
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);
 gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.wildMotion6,0);gl.uniform3f(loc.color,1,1,1);
 gl.uniform1f(loc.roughness,d.rough||.7);gl.uniform1f(loc.metallic,d.metal||.1);
 gl.uniform1f(loc.leafAlphaH,0);gl.uniform1f(loc.alphaCut,0);
 gl.enableVertexAttribArray(j4Loc);gl.enableVertexAttribArray(w4Loc);
 d.tex=barraGpu.tex;
 let drawn=0;
 try{
  gl.uniform1f(loc.skinD,1);
  for(const it of items){
   const y=barraShowJ?((Number.isFinite(S.y)?S.y:0)+1.0):d28fY(it,t),h=it.h,lod=it.dist<=it.near?0:1;
   gl.uniform3f(loc.pos,it.x,y,it.z);gl.uniform3f(loc.sz,h,h,h);
   gl.uniformMatrix3fv(loc.rotation,false,rotY(it.a));
   gl.uniformMatrix4fv(loc.bones,false,barraBones(t,it.phase||0));
   barraGpu.tex.forEach((tx,i)=>{if(!tx)return;gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tx)});
   for(const g of barraGpu.groups){
    if(g.lod!==lod&&barraGpu.groups.some(x=>x.lod===lod))continue;
    gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
    for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32],[j4Loc,4,48],[w4Loc,4,64]]){
     gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,80,o);
    }
    gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);
    stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;barraDraws++;barraTri+=g.count/3;
   }
   drawn++;
  }
 }finally{
  gl.uniform1f(loc.skinD,0);gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.wildMotion6,0);gl.uniform1f(loc.windD,0);
  gl.disableVertexAttribArray(j4Loc);gl.disableVertexAttribArray(w4Loc);
  gl.vertexAttrib4f(j4Loc,0,0,0,0);gl.vertexAttrib4f(w4Loc,0,0,0,0);
  gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);
  gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);
  gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;
 }
 return drawn;
}
window.barracudaStatusJ=()=>({state:barraState,loaded:!!BARRA28J,gpu:!!barraGpu,draws:barraDraws,
 tri:barraTri,joints:BARRA28J?BARRA28J.joints.length/3:0,
 animated:BARRA28J?BARRA28J.animatedJoints:[],keys:BARRA28J?BARRA28J.keys:0,
 duration:BARRA28J?BARRA28J.duration:0,lods:barraGpu?barraGpu.groups.map(g=>[g.lod,g.count/3]):[],
 error:(barraGpu&&barraGpu.error)||null});
"""


def patch(path):
    s = path.read_text(encoding='utf-8')
    if 'D28-J: rigged barracuda' in s:
        print('already patched', path)
        return

    # 0. guard an early sea render before data/scans.js has loaded (name undefined)
    old_scan = "function drawScan015D4(name,x,y,z,scale,angle){const d=scanData015D4[name]"
    assert s.count(old_scan) == 1
    s = s.replace(old_scan, "function drawScan015D4(name,x,y,z,scale,angle){if(!name)return false;const d=scanData015D4[name]")

    # 1. skinning attributes + 5 bone matrices, gated by skinD
    old_decl = ('const GPU015B_VS=\'attribute vec3 p; attribute vec3 n; attribute vec2 uv4; attribute vec4 tan4; '
                'varying mediump vec2 UV4; varying mediump vec4 T4; uniform mat4 vp; uniform vec3 pos,sz; '
                'uniform mat3 rotation; uniform float windD;')
    assert s.count(old_decl) == 1, path
    s = s.replace(old_decl, old_decl.replace('uniform float windD;',
        'uniform float windD; uniform float skinD; uniform mat4 bones[5]; attribute vec4 j4; attribute vec4 w4;'))
    old_main = 'void main(){UV4=uv4;T4=vec4(rotation*tan4.xyz,tan4.w);localD=p;vec3 p6=p;'
    assert s.count(old_main) == 1
    s = s.replace(old_main, 'void main(){UV4=uv4;T4=vec4(rotation*tan4.xyz,tan4.w);localD=p;vec3 p6=p;'
                            'vec3 nS=n;if(skinD>.5){mat4 bm=w4.x*bones[int(j4.x)]+w4.y*bones[int(j4.y)]'
                            '+w4.z*bones[int(j4.z)]+w4.w*bones[int(j4.w)];p6=(bm*vec4(p,1.)).xyz;nS=mat3(bm)*n;}')
    old_n = 'N=normalize(rotation*(n/max(abs(sz),vec3(.001))));'
    assert s.count(old_n) == 1
    s = s.replace(old_n, 'N=normalize(rotation*(nS/max(abs(sz),vec3(.001))));')

    # 2. locations and attribute setup
    old_loc = "pp=gl.getAttribLocation(prog,'p');nn=gl.getAttribLocation(prog,'n');"
    assert s.count(old_loc) == 1
    s = s.replace(old_loc, "pp=gl.getAttribLocation(prog,'p');nn=gl.getAttribLocation(prog,'n');"
                           "j4Loc=gl.getAttribLocation(prog,'j4');w4Loc=gl.getAttribLocation(prog,'w4');")
    old_uv = 'uv4Loc=gl.getAttribLocation(prog,\'uv4\');tan4Loc=gl.getAttribLocation(prog,\'tan4\');'
    assert s.count(old_uv) == 1
    s = s.replace(old_uv, old_uv + 'loc.bones=gl.getUniformLocation(prog,\'bones[0]\');'
                                   'gl.uniform1f(gl.getUniformLocation(prog,\'skinD\'),0);'
                                   'gl.disableVertexAttribArray(j4Loc);gl.disableVertexAttribArray(w4Loc);')
    old_vars = 'let loc={},pp,nn,uv4Loc,tan4Loc,'
    assert s.count(old_vars) == 1
    s = s.replace(old_vars, 'let loc={},pp,nn,uv4Loc,tan4Loc,j4Loc=-1,w4Loc=-1,')

    # 3. payload bridge
    old_bridge = " models28j:v=>{Object.assign(scanData015D4,Object.fromEntries(Object.entries(v).map(([k,d])=>['d28j-'+k,d])));bound=null},"
    assert s.count(old_bridge) == 1
    s = s.replace(old_bridge, old_bridge +
                  "\n barracuda28j:v=>{BARRA28J=v;barraState='ready';bound=null},")

    # 4. renderer block before the tree block
    anchor = '/* D28-J: island tree and jacaranda'
    assert s.count(anchor) == 1
    s = s.replace(anchor, BLOCK + '\n' + anchor)

    # 5. a grown barracuda is 1.4-1.8 m long (the payload's long axis is 1 unit)
    old_h = "barracuda:   {parts: ['barracuda'],   zones: ['sea', 'reef'],                 h: [.85, 1.25],"
    assert s.count(old_h) == 1
    s = s.replace(old_h, "barracuda:   {parts: ['barracuda'],   zones: ['sea', 'reef'],                 h: [1.40, 1.75],")

    # 6. stop the static barracuda from being placed/drawn; draw the skinned one
    old_filter = 'const selected=d28fBuckets28G(plan28F(zone),zone,t).slice(0,S.quality===\'high\'?6:4);'
    assert s.count(old_filter) == 1
    s = s.replace(old_filter, 'const selected=d28fBuckets28G(plan28F(zone),zone,t)'
                              '.filter(([b])=>b!==\'barracuda\').slice(0,S.quality===\'high\'?6:4);')
    old_tail = ' drawTreesJ(zone,t);\n showcase28F(t);\n}'
    assert s.count(old_tail) == 1
    s = s.replace(old_tail, ' drawTreesJ(zone,t);\n showcase28F(t);\n}')
    # the skinned barracuda must not depend on the D28-F payload being loaded
    old_call = 'modelsD28F(zone,t);'
    assert s.count(old_call) == 1
    s = s.replace(old_call, 'modelsD28F(zone,t);\n if(!previewMode&&gl&&S.quality!==\'low\'){drawBarracudaJ(zone,t);drawTreesJ(zone,t)}')
    path.write_text(s, encoding='utf-8')
    print('patched', path)


for ed in EDITIONS:
    patch(REL / ed / 'app' / 'render.js')
