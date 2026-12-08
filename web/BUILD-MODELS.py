from pathlib import Path
p=Path(__file__).parent
s=(p/'index.no004.html').read_text()
s=s.replace('v0.4.0','v0.5.0')
s=s.replace('</style>', '.model-preview{display:block;width:100%;height:168px;max-height:32vh;border:1px solid #52766b;border-radius:12px;background:#203a40;touch-action:none}.model-note{font-size:11px;color:#b5c7c4;margin:3px 0 6px}</style>',1)
# Keep the previous UI and add a viewer only to observation and the research room.
needle='function observe(){'
s=s.replace(needle,'''function modelPreview(id){return `<canvas class="model-preview" data-model="${esc(id)}" width="420" height="168" aria-label="3D model"></canvas><p class="model-note" data-no-translate>${locale()==='ja'?'模式的な3Dモデル・ドラッグで回転（実物の識別には使えません）':'Stylized 3D model · drag to rotate · not for identification'}</p>`}
'''+needle,1)
s=s.replace('<p>${e.info}</p><p class="muted">安全な距離', '${modelPreview(e.id)}<p>${e.info}</p><p class="muted">安全な距離',1)
s=s.replace("doctorCard('こんにちは！ 危険を避けて、観察しながら冒険しよう。')+tile", "doctorCard('こんにちは！ 危険を避けて、観察しながら冒険しよう。')+modelPreview('doctor')+tile",1)
# Extend the renderer with rotation and consistent normal handling for GPU and CPU.
s=s.replace('uniform vec3 pos,sz; varying float light; void main(){gl_Position=vp*vec4(p*sz+pos,1.);light=.57+.43*max(0.,dot(normalize(n),normalize(vec3(-.4,.9,.5))));}', 'uniform vec3 pos,sz; uniform mat3 rotation; varying float light; void main(){gl_Position=vp*vec4(rotation*(p*sz)+pos,1.);light=.57+.43*max(0.,dot(normalize(rotation*(n/max(abs(sz),vec3(.001)))),normalize(vec3(-.4,.9,.5))));}')
s=s.replace("['vp','pos','sz','color']", "['vp','pos','sz','color','rotation']")
s=s.replace('return {b,count:v.length/6}', 'return {b,v,count:v.length/6}')
start=s.index('let vp,triangles=')
end=s.index('const norm=',start)
s=s[:start]+'''let vp,triangles=[],sw=0,sh=0,previewMode=false;
function mesh(m,x,y,z,w,h,d,c,R=unit){if(!gl||previewMode){const v=m.v,base=rgb(c).map(a=>a*255),project=(a,b,c)=>[R[0]*a+R[3]*b+R[6]*c,R[1]*a+R[4]*b+R[7]*c,R[2]*a+R[5]*b+R[8]*c];for(let i=0;i<v.length;i+=18){let pts=[],depth=0,light=0,valid=true;for(let j=0;j<18;j+=6){let p=project(v[i+j]*w,v[i+j+1]*h,v[i+j+2]*d),X=p[0]+x,Y=p[1]+y,Z=p[2]+z;let q=vp[3]*X+vp[7]*Y+vp[11]*Z+vp[15];if(q<.12){valid=false;break}let a=(vp[0]*X+vp[4]*Y+vp[8]*Z+vp[12])/q,b=(vp[1]*X+vp[5]*Y+vp[9]*Z+vp[13])/q;pts.push([(a+1)*sw/2,(1-b)*sh/2]);depth+=q;let n=project(v[i+j+3]/Math.max(.001,w),v[i+j+4]/Math.max(.001,h),v[i+j+5]/Math.max(.001,d));light+=.57+.43*Math.max(0,(-.4*n[0]+.9*n[1]+.5*n[2])/(1.11*(Math.hypot(...n)||1)))}if(valid){let [a,b,d]=pts;let area=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(Math.abs(area)<.04)continue;triangles.push({pts,depth:depth/3,color:'rgb('+base.map(a=>Math.round(a*light/3)).join(',')+')'})}}return}if(bound!==m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(pp);gl.enableVertexAttribArray(nn);gl.vertexAttribPointer(pp,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(nn,3,gl.FLOAT,false,24,12);bound=m}gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,w,h,d);gl.uniformMatrix3fv(loc.rotation,false,R);gl.uniform3fv(loc.color,rgb(c));gl.drawArrays(gl.TRIANGLES,0,m.count)}const box=(...a)=>mesh(C,...a),ball=(...a)=>mesh(B,...a);
'''+s[end:]
start=s.index('function creature(e,t)');end=s.index('let prevRender=',start)
s=s[:start]+(p/'models.no005.js').read_text()+'''
function creature(e,t){let y=S.zone==='museum'?.77:S.zone==='sea'?.12+Math.sin(t*.002+e.x)*.07:0;detailed(e,t,e.x,e.z,y);box(e.x,1.55+y,e.z,.12,.12,.12,S.master.includes(e.id)?'#a9e66d':'#ffe49a')}
let heading=0,oldX=S.x,oldZ=S.z,oldZone=S.zone;
function avatar(t){let sea=S.zone==='sea',y=sea?3.1-depth:0;if(oldZone===S.zone&&move.size&&Math.hypot(S.x-oldX,S.z-oldZ)>.0001)heading=Math.atan2(S.x-oldX,S.z-oldZ);oldX=S.x;oldZ=S.z;oldZone=S.zone;human(t,{x:S.x,y,z:S.z,heading,walking:move.size>0,swimming:sea,skin:S.avatar.skin,shirt:S.avatar.color,hat:S.avatar.hat,boots:S.equipped.boots,suit:S.equipped.suit})}
let lastPreview=-1000,previewNode=null,previewAngle=.65,dragX=null;
function preview(t){const node=busy&&!$('overlay').hidden?document.querySelector('canvas[data-model]'):null;if(!node){previewNode=null;return}if(node!==previewNode){previewNode=node;previewAngle=.65;dragX=null;lastPreview=-1000;node.onpointerdown=e=>{dragX=e.clientX;node.setPointerCapture(e.pointerId)};node.onpointermove=e=>{if(dragX!==null){previewAngle+=(e.clientX-dragX)*.018;dragX=e.clientX;lastPreview=-1000}};node.onpointerup=node.onpointercancel=node.onlostpointercapture=()=>dragX=null}if(t-lastPreview<120)return;lastPreview=t;const g=node.getContext('2d');if(!g)return;let old=[vp,triangles,sw,sh];previewMode=true;try{sw=node.width;sh=node.height;triangles=[];let doctor=node.dataset.model==='doctor',e=entries.find(e=>e.id===node.dataset.model),aim=doctor?.73:.40,dist=doctor?2.7:2.45;vp=camera([Math.sin(previewAngle)*dist,aim+1.05,Math.cos(previewAngle)*dist],[0,aim,0],sw/sh);g.fillStyle='#203a40';g.fillRect(0,0,sw,sh);mesh(F,0,-.05,0,2.3,1,2.3,'#365953');if(doctor)doctorModel(t,0,0);else if(e)detailed(e,t,0,0,0);paint(g);node.dataset.rendered='true'}finally{[vp,triangles,sw,sh]=old;previewMode=false}}
function paint(g){triangles.sort((a,b)=>b.depth-a.depth);for(let f of triangles){g.beginPath();g.moveTo(...f.pts[0]);g.lineTo(...f.pts[1]);g.lineTo(...f.pts[2]);g.closePath();g.fillStyle=f.color;g.fill()}}
window.modelCoverage=()=>Object.fromEntries(entries.map(e=>[e.id,modelTypes[e.id]||null]));window.modelPreviewAngle=()=>previewAngle;
'''+s[end:]
s=s.replace('avatar(t);if(soft){triangles.sort((a,b)=>b.depth-a.depth);for(let f of triangles){soft.beginPath();soft.moveTo(...f.pts[0]);soft.lineTo(...f.pts[1]);soft.lineTo(...f.pts[2]);soft.closePath();soft.fillStyle=f.color;soft.fill()}}}', '''if(['forest','mainland','town','beach'].includes(zone))doctorModel(t,5.85,6.55,0,.4);avatar(t);if(soft)paint(soft)}''',1)
s=s.replace('window.render3D=render;', 'window.render3D=t=>{render(t);preview(t)};',1)
# Keep self-contained offline build; preserve source used for exact regeneration.
(p/'index.html').write_text(s)
