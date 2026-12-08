from pathlib import Path
import json, trimesh, numpy as np
p=Path(__file__).parent;s=(p/'index.no005.html').read_text()
def r(a,b):
 global s
 assert a in s,a[:120]
 s=s.replace(a,b,1)
models={}
for name in ('ground-grass','ground-riveropen','cliff-corner-rock'):
 scene=trimesh.load(p/'assets/no005b/prepared'/f'{name}.glb',force='scene',process=False);m=scene.dump(concatenate=True);v=np.asarray(m.vertices);c=(v.min(0)+v.max(0))/2;v=v-np.array([c[0],v.min(0)[1],c[2]])
 models[name]=[round(float(q),7) for face,n in zip(m.faces,m.face_normals) for i in face for q in [*v[i],*n]]
(p/'ocean-assets.json').write_text(json.dumps(models,separators=(',',':')))
r('const initial=()=>',(p/'ocean.no006.js').read_text()+'\nconst initial=()=>')
s=s.replace('v0.5.0','v0.6.0').replace('ADVENTURE!! | No.004','ADVENTURE!! | No.006')
r('<div class="over" id="zoneLabel">','<div id="oceanHUD" hidden style="position:absolute;bottom:8px;left:8px;background:#102c38e8;color:#d2f4fa;padding:6px 9px;border-radius:9px;font-size:11px;pointer-events:none;z-index:2"></div><div class="over" id="zoneLabel">')
r('function update(){const n=near();',"function update(){const hud=$('oceanHUD');hud.hidden=S.zone!=='sea';if(!hud.hidden){const o=Ocean.status();hud.textContent=(locale()==='ja'?'水深（ゲーム） ':'Depth (game) ')+o.depth.toFixed(1)+' / 3.0 · '+(locale()==='ja'?'目標 ':'Target ')+o.target.toFixed(1)}const n=near();")
r('let lastSave=0;function loop','let lastSave=0,lastOceanZone=false;function loop')
r('if(!busy&&move.size){let dx=0,dz=0;',"if(S.zone!=='sea'&&lastOceanZone){Ocean.reset();lastOceanZone=false}if(S.zone==='sea')lastOceanZone=true;if(!busy&&(move.size||S.zone==='sea')){let dx=0,dz=0;")
r('S.x=Math.max(.45,Math.min(11.55,S.x+dx/len*3.7*dt));S.z=Math.max(.45,Math.min(11.55,S.z+dz/len*3.7*dt));',"if(S.zone==='sea'){const p=Ocean.step(dt,S.x,S.z,dx,dz);S.x=p.x;S.z=p.z}else{S.x=Math.max(.45,Math.min(11.55,S.x+dx/len*3.7*dt));S.z=Math.max(.45,Math.min(11.55,S.z+dz/len*3.7*dt));}")
r("&&dist(e)<((S.zone==='sea'","&&(S.zone==='sea'?Ocean.hazardDistance(e,S.x,S.z):dist(e))<((S.zone==='sea'")
r('const a=t*.00045+x;e.x=x+Math.sin(a)*.26;e.z=z+Math.cos(a)*.26',"const a=S.zone==='sea'?Ocean.status().clock*.55+x:t*.00045+x;let r=S.zone==='sea'?(e.icon==='🪼'?.45:e.icon==='🐙'?.18:.52):.26;e.x=x+Math.sin(a)*r;e.z=z+Math.cos(a)*r")
r('window.resetDepth=()=>{depth=0};window.getDepth=()=>depth;', 'window.resetDepth=()=>{depth=0;Ocean.reset()};window.getDepth=()=>Ocean.status().target;window.getOceanState=()=>Ocean.status();')
r("depth=Math.min(3,depth+.55);say('潜水中（ゲーム内）')","Ocean.command(.55);say('潜水中（ゲーム内）')")
r("depth=Math.max(0,depth-.55);say(depth?'浮上中':'浅瀬に浮上（ゲーム内）')","if(S.zone==='sea'){Ocean.command(-.55);say(Ocean.status().target?'浮上中':'浅瀬に浮上（ゲーム内）')}")
r('const C=buffer(cube),B=buffer(sphere),F=buffer(', 'const A006=Object.fromEntries(Object.entries('+json.dumps(models,separators=(',',':'))+').map(([k,v])=>[k,buffer(v)]));window.assetGeometryCounts=()=>Object.fromEntries(Object.entries(A006).map(([k,v])=>[k,v.count/3]));const C=buffer(cube),B=buffer(sphere),F=buffer(')
r("S.zone==='sea'?.12+Math.sin(t*.002+e.x)*.07:0","S.zone==='sea'?Ocean.creatureY(e):0")
s=s.replace('sea?3.1-depth:0','sea?Ocean.height():0')
r('let q=spin([a,b,c],heading);','let q=spin(swimming?[a,.35+c,.60-b]:[a,b,c],heading);')
r('let prevRender=-1000;function render',"function reefFish(f){const R=rotY(f.heading),p=(a,b,c)=>spin([a,b,c],f.heading).map((v,i)=>v+[f.x,f.y,f.z][i]);mesh(B,f.x,f.y,f.z,.21,.19,.43,f.color,R);mesh(C,...p(0,0,-.25),.045,.17,.15,f.color,R);mesh(B,...p(.09,.035,.12),.035,.035,.035,'#24424c');}\nlet prevRender=-1000;function render")
r('let sky=rgb(Z.sky);',"let waterColor=sea?(Ocean.status().depth>1.6?'#245d76':Ocean.status().depth>.25?'#4c92ab':'#9dd5df'):Z.sky;let sky=rgb(waterColor);")
r('soft.fillStyle=Z.sky;soft.fillRect','soft.fillStyle=waterColor;soft.fillRect')
r('mesh(F,i+.5,.005,j+.5,1,1,1,(i+j)%2===0?Z.alt:Z.ground);',"mesh((zone==='forest'||zone==='mainland')?A006['ground-grass']:F,i+.5,.005,j+.5,1,1,1,sea?((i+j)%2===0?'#b8ab82':'#aa9f79'):(i+j)%2===0?Z.alt:Z.ground);")
r("else if(sea){for(let [x,z] of trees){ball(x,.23,z,.8,.45,.65,'#6d9692');for(let i=0;i<3;i++)ball(x+i*.15-.15,.45+i*.10,z,.25,.65,.25,'#d08e85')}}", "else if(sea){for(let [i,o] of Ocean.obstacles.entries()){const {x,z,height}=o;mesh(A006['cliff-corner-rock'],x,0,z,3.1,height,3.1,'#829e9b',rotY(i*.8));ball(x,.20,z,.76,.40,.72,'#6d9692');for(let j=0;j<3;j++){let c=['#d48a89','#dcab65','#8db6b0'][i%3];limb([x,.28,z],[x+(j-1)*.27,height,z+.12*j],.12,c);ball(x+(j-1)*.27,height,z+.12*j,.20,.18,.20,c)}}for(const f of Ocean.fish())reefFish(f);if(Ocean.status().depth<.25){for(let i=0;i<4;i++)mesh(A006['ground-riveropen'],2+i*2.6,3.03,11.65,2.6,1,.5,'#75c8d6')}}")
r("else{box(6,.02,1.0,12,.03,2.2,'#3ca3bf');","else{mesh(A006['ground-riveropen'],6,.04,1.0,12,1,2.2,'#3ca3bf');")
(p/'index.html').write_text(s)
