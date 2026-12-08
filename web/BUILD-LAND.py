from pathlib import Path
p=Path(__file__).parent;s=(p/'index.no006.html').read_text()
def r(a,b):
 global s
 assert a in s,a[:100]
 s=s.replace(a,b,1)
s=s.replace('v0.6.0','v0.7.0').replace('No.006</title>','No.007</title>')
r('</style>',(p/'landscape.no007.css').read_text()+'</style>')
r('<p id="localeNotice"', '<p id="orientationNote" class="orientation-note">横画面推奨 · 縦画面でも遊べます</p><p id="localeNotice"')
r('const initial=()=>',(p/'land.no007.js').read_text()+'\nconst initial=()=>')
r("const a=LOCALES[locale()];document.documentElement.lang=locale();", "const a=LOCALES[locale()];document.documentElement.lang=locale();setText($('orientationNote'),locale()==='ja'?'横画面推奨 · 縦画面でも遊べます':'Landscape recommended · Portrait supported');")
r('S.x=Math.max(.45,Math.min(11.55,S.x+dx/len*3.7*dt));S.z=Math.max(.45,Math.min(11.55,S.z+dz/len*3.7*dt));','const p=Land.step(S.zone,S.x,S.z,dx,dz,dt);S.x=p.x;S.z=p.z;')
r("window.addEventListener('resize',resize);resize();", "window.addEventListener('resize',()=>{move.clear();resize()});if(window.ResizeObserver)new ResizeObserver(resize).observe(W);resize();")
r("let path=S.zone==='town'&&(x===5||x===6||z===5||z===6);", "let path=Land.path(S.zone,x+.5,z+.5);")
r("path?'#747f7b'", "path?(S.zone==='town'?'#747f7b':'#b7a17b')")
a=s.index('for(let [x,z] of trees){objs.push');b=s.index("if(S.zone==='museum')",a)
s=s[:a]+'''for(const o of Land.props(S.zone)){const {x,z,w,d,h,kind}=o;objs.push({x,z,draw:()=>{if(['house','lab','clinic'].includes(kind)){box(x-w/2,z-d/2,w,h,d,'#b76646','#adad98','#e8d1ac');box(x-w/2-.1,z-d/2-.1,w+.2,.15,d+.2,'#a7503d','#78432f','#c67758',h);if(kind!=='house')emoji(x,h+.3,z,kind==='clinic'?'✚':'🧪',.6)}else if(kind==='rock'){box(x-w/2,z-d/2,w,h,d,'#a2a49a','#707e75','#8d9b90')}else{box(x-.12,z-.12,.24,h,.24,'#876844','#62462f','#785638');circle(x,h+.2,z,.65,kind==='pine'?'#356648':'#39764b');circle(x-.2,h+.4,z,.52,'#549450')}}})}if(S.zone==='sea')for(const [x,z] of trees)objs.push({x,z,draw:()=>emoji(x,.2,z,(x+z)%2?'🪸':'🪨',.9)});''' +s[b:]
r("for(let e of entries.filter(e=>e.zone===S.zone)){mc.fillStyle", "for(const o of Land.props(S.zone)){mc.fillStyle=['house','lab','clinic'].includes(o.kind)?'#cc9c73':'#365b42';mc.fillRect(5+(o.x-o.w/2)*5,5+(o.z-o.d/2)*5,Math.max(2,o.w*5),Math.max(2,o.d*5))}for(let e of entries.filter(e=>e.zone===S.zone)){mc.fillStyle")
# use a single shared layout in both views; original meshes remain available for ocean and museum.
a=s.index("if(zone==='forest'||zone==='mainland'){for(let [x,z] of trees)");b=s.index("else if(zone==='museum')",a)
s=s[:a]+'''if(['forest','mainland','town','beach'].includes(zone)){landscape(zone,t)}'''+s[b:]
# remove legacy beach fallback branch (now unreachable) for clarity
r("else{mesh(A006['ground-riveropen'],6,.04,1.0,12,1,2.2,'#3ca3bf');for(let [x,z] of [[1,5],[10,5],[2,10],[10,10]]){box(x,1,z,.15,2,.15,'#9e7852');ball(x,2.2,z,1.5,.4,1.5,'#54915d')}}", '')
r("sea?((i+j)%2===0?'#b8ab82':'#aa9f79'):(i+j)%2===0?Z.alt:Z.ground", "sea?((i+j)%2===0?'#b8ab82':'#aa9f79'):Land.path(zone,i+.5,j+.5)?(zone==='town'?'#687573':'#b6a077'):(i+j)%2===0?Z.alt:Z.ground")
r('let prevRender=-1000;', '''function landscape(zone,t){
 if(zone==='beach')mesh(A006['ground-riveropen'],6,.04,1,12,1,2.2,'#3ca3bf');
 if(zone==='town'){for(let j=1;j<12;j+=2){box(j,.025,6,.50,.012,.045,'#e9d9a2');box(6,.025,j,.045,.012,.50,'#e9d9a2')}}
 for(const o of Land.visible(zone,S.x,S.z)){const {x,z,w,d,h,kind}=o;
 if(['house','clinic','lab'].includes(kind)){const c=kind==='house'?'#e7d4ad':'#cbded8';box(x,h/2,z,w,h,d,c);box(x,h+.08,z,w+.23,.16,d+.23,kind==='house'?'#a9523c':'#527c79');box(x,.3,z+d/2+.01,.35,.6,.035,'#63584c');for(const a of [-.33,.33])box(x+a*w,h*.65,z+d/2+.025,.28,.3,.04,'#547c8b');if(kind!=='house'){box(x,h+.37,z,.6,.36,.10,'#f3efe4');box(x,h+.37,z+.06,.09,.24,.025,'#bf5550');box(x,h+.37,z+.06,.24,.09,.025,'#bf5550')}}
 else if(kind==='rock')mesh(A006['cliff-corner-rock'],x,0,z,w*5,h,d*5,'#8e9e91');
 else {limb([x,0,z],[x,h,z],.24,'#846346');if(kind==='palm'){for(let j=0;j<6;j++){const a=j*Math.PI/3;limb([x,h,z],[x+Math.sin(a)*.68,h-.22,z+Math.cos(a)*.68],.19,'#5d9853',.32)}}else if(kind==='pine'){for(let j=0;j<3;j++)ball(x,h-.4+j*.32,z,1.3-j*.28,.66,1.3-j*.28,['#356346','#487a4c','#669459'][j])}else{ball(x,h+.15,z,1.45,1.1,1.4,'#39764b');ball(x-.23,h+.5,z,1.05,.75,1,'#598f51')}}}
}
let prevRender=-1000;''')
(p/'index.html').write_text(s)
