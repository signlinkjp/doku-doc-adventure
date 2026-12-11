#!/usr/bin/env python3
"""No.015-D26 build.

* formally integrates the D25 world scale into the source (no post-build patching)
* splits the 29.9MB single-file HTML into an app + lazy data payload
* re-places the 100 poison lessons / labs / rescue posts / supply posts across the
  enlarged fields, and adds an 8m spatial grid for props + per-zone entry index
* injects the converted crown-of-thorns starfish model for the オニヒトデ lesson

Usage: build_d26.py [out_dir]   (source: releases/no015-d23-d)
"""
import json
import pathlib
import re
import shutil
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from extract_lib import cut_all, stmt_end, obj_literal, rep  # noqa: E402

BASE = pathlib.Path('releases/no015-d23-d')
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d26')

FIELD = ("const FIELD014B=100; // legacy base field (fallback only)\nconst FIELD_D26=Object.freeze({forest:160,sea:160,town:160,beach:160,mainland:240,"
         "asia_east:320,asia_southeast:320,asia_coast:320,museum:12});\n"
         "const fieldSizeD26=z=>FIELD_D26[z]??FIELD014B;\n"
         "const humanScaleD26=z=>z==='museum'?1:.65;\n"
         "window.worldScaleD26=()=>({zone:S.zone,extent:fieldSizeD26(S.zone),humanScale:humanScaleD26(S.zone),fictional:true});")

DIST = r"""/* D26: deterministic district plan. Every enlarged field is divided into ~32m districts so the
   100 lessons, field labs, rescue posts and supply posts stay spread out with no blank region. */
const DIST26=(()=>{const cache=new Map();const build=zone=>{const E=fieldSizeD26(zone),out=[];if(zone==='museum')return out;
 const span=Math.max(24,E-24),n=Math.max(1,Math.round(span/32)),step=span/n;
 for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const x=12+i*step,z=12+j*step;if(Math.hypot(x-5,z-7)<22)continue;out.push({x,z});}
 return out;};return zone=>{if(!cache.has(zone))cache.set(zone,build(zone));return cache.get(zone);};})();
const districtsD26={};
function districtList26(zone){if(districtsD26[zone])return districtsD26[zone];const land=isLand(zone),list=DIST26(zone),kinds=(zone==='sea'||zone==='reef'||zone==='asia_coast')?['dive','dive','dive','dive']:land?['lab','clinic','supply','house']:['lab','clinic','supply','house'];
 const out=list.map((d,i)=>({x:d.x,z:d.z,kind:kinds[i%kinds.length]}));districtsD26[zone]=out;return out;}
window.districtList26Api=zone=>districtList26(zone).map(d=>({x:d.x,z:d.z,kind:d.kind}));
const DIST_CURSOR26={},DIST_ORDER26={};
function districtOrder26(zone){let o=DIST_ORDER26[zone];if(!o){const l=districtList26(zone);o=l.map((d,i)=>[((i*2654435761)%4294967296)/4294967296,i]).sort((a,b)=>a[0]-b[0]).map(x=>l[x[1]]);DIST_ORDER26[zone]=o;}return o;}
/* D26: one placement routine for every lesson block. Round-robin over the shuffled districts with a
   golden-angle offset inside each; nearest point clear of props, water obstacles, base camp and
   other creatures. Deterministic, never throws. */
function clearAtD26(zone,x,z){const sea=isSea(zone),m=.5;for(const [dx,dz] of [[0,0],[m,0],[-m,0],[0,m],[0,-m]]){const a=x+dx,b=z+dz;if(Land.hit(zone,a,b)||(sea&&Ocean.hit(a,b,0)))return false}return true}
function d26Hash(t){let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function placeD26(zone,id){const E=fieldSizeD26(zone),order=districtOrder26(zone);if(!order.length)return [5,5];
 const D=order.length,seed=d26Hash(zone+'|'+id),first=seed%D;
 const side=DIST_CURSOR26[zone+'|'+first]=(DIST_CURSOR26[zone+'|'+first]||0)+1;
 for(let a=0;a<D*4;a++){const k=(first+((a*7)%D))%D,d=order[k],ring=Math.floor(a/D),slot=DIST_CURSOR26[zone+'|'+k]||0;
  const ang=seed%628/100+slot*2.399963+ring*.62,rad=6.4+2.1*slot+ring*1.6;
  const x=Math.max(1.2,Math.min(E-1.2,d.x+Math.cos(ang)*rad)),z=Math.max(1.2,Math.min(E-1.2,d.z+Math.sin(ang)*rad));
  if(!clearAtD26(zone,x,z))continue;
  if(Math.hypot(x-5,z-5)<3.4||Math.hypot(x-5.85,z-6.55)<3.4)continue;
  if(entries.some(e=>e.zone===zone&&Math.hypot(e.x-x,e.z-z)<2.2))continue;
  DIST_CURSOR26[zone+'|'+k]=slot+1;
  return [x,z];}
 const d=order[first];return [d.x,d.z];}"""

BRIDGE = r"""
/* D26 data bridge: the heavy 3D payload lives in data/*.js and is loaded after first paint.
   Each bridge adopts its payload, then re-runs only the derived setup that needs it. */
const D26_LOADED={},D26_FAILED={};
window.d26Data={
 meshes:v=>{mossRocksF=v},
 meshesRaw:v=>{mossRocksF=v{MOSS_MAP}},
 atlas:v=>{Object.assign(atlasImages9,v)},
 scans:v=>{Object.assign(scanData015D4,v);d26InitScans()},
 imported:v=>{Object.assign(importedData015D3,v);d26InitImported()},
 assets9:v=>{Object.assign(assets9Data,v)},
 assets8:v=>{Object.assign(assets8Data,v)},
 wild:v=>{Object.assign(wildData015D6,v);d26InitWild()},
 nature:v=>{Object.assign(natureDataG,v)},
 islands:(a,b)=>{Object.assign(islandTreeI,a);Object.assign(islandTreeIB,b)},
 forestTex:v=>{FOREST_TEX22=v;initForestTex22()},
 status:()=>({loaded:{...D26_LOADED},failed:{...D26_FAILED},
   counts:{scans:Object.keys(scanData015D4).length,wild:Object.keys(wildData015D6).length,
   nature:Object.keys(natureDataG).length,islands:Object.keys(islandTreeI).length+Object.keys(islandTreeIB).length,
   assets9:Object.keys(assets9Data).length,assets8:Object.keys(assets8Data).length,
   atlas:Object.keys(atlasImages9).length,meshes:mossRocksF.length,uploaded:Object.keys(scans015D4).length}})
};
window.d26Status=()=>window.d26Data.status();
window.d26Quality=()=>({pixelRatioD23D,adaptD23D,reset:()=>{budgetStateD23D={mode:null,zone:null,scale:1.5,slow:0,fast:0}}});
const D26_QUEUE=['data/meshes.js','data/atlas.js','data/imported.js','data/assets9.js','data/assets8.js','data/scans.js','data/wild.js','data/textures.js','data/nature.js','data/islands.js'];
const D26_NEED={forest:['data/textures.js','data/nature.js','data/islands.js','data/wild.js'],mainland:['data/textures.js','data/nature.js','data/islands.js','data/wild.js'],asia_east:['data/textures.js','data/nature.js','data/islands.js','data/wild.js'],asia_southeast:['data/textures.js','data/nature.js','data/islands.js','data/wild.js'],sea:['data/scans.js','data/wild.js'],reef:['data/scans.js','data/wild.js'],beach:['data/scans.js','data/wild.js'],asia_coast:['data/scans.js','data/wild.js']};
const d26Pending=[...D26_QUEUE];let d26Busy=false,d26PriorityZone=null;
function d26Prioritize(zone){if(zone===d26PriorityZone)return;d26PriorityZone=zone;const need=D26_NEED[zone]||[];d26Pending.sort((a,b)=>(need.indexOf(b)+1||99)-(need.indexOf(a)+1||99));}
function d26Next(){if(d26Busy)return;const file=d26Pending.shift();if(!file)return;d26Busy=true;
 const s=document.createElement('script');s.src=file;s.async=false;
 s.onload=()=>{D26_LOADED[file]=Date.now();d26Busy=false;d26Next()};
 s.onerror=()=>{D26_FAILED[file]=Date.now();d26Busy=false;d26Next()};
 document.body.appendChild(s);}
d26Prioritize(S.zone);
window.addEventListener('load',()=>{setTimeout(d26Next,140);setInterval(()=>{d26Prioritize(S.zone);if(!d26Busy&&d26Pending.length&&!document.hidden)d26Next()},900)});
"""

HEAD_COMMENT = '/* No.015-D26 */\n\n'
CURRICULUM_NAMES = [('const newLessons=', 'newLessons'), ('const domesticTopicsD15=', 'domesticTopicsD15'),
                    ('const topicsD16=', 'topicsD16'), ('const topicsD17=', 'topicsD17'),
                    ('const LOCALES=', 'LOCALES'), ('const english010=', 'english010'),
                    ('const toxinFactsD12=', 'toxinFactsD12'), ('const toxinLexD14=', 'toxinLexD14'),
                    ('const questionsExtraD14=', 'questionsExtraD14'), ('const lexD17=', 'lexD17'),
                    ('const questionBankD12=', 'questionBankD12'), ('const questionsExtraD13=', 'questionsExtraD13'),
                    ('const okQuestionsD15=', 'okQuestionsD15'), ('const questionBankD15=', 'questionBankD15'),
                    ('const questionBankD16=', 'questionBankD16')]


def h(b):
    return __import__('hashlib').sha256(b).hexdigest()


def take(s, anchor, name, empty='{}'):
    """Replace `const NAME=<literal>;` with `let NAME=<empty>;` and return the value expression."""
    i = s.find(anchor)
    assert i >= 0, 'anchor missing: ' + anchor
    assert s.count(anchor) == 1, 'anchor repeated: ' + anchor
    end = stmt_end(s, i)
    stmt = s[i:end]
    head = 'const %s=' % name
    assert stmt.startswith(head) and stmt.endswith(';'), stmt[:50]
    value = stmt[len(head):-1]
    return s[:i] + ('let %s=%s;' % (name, empty)) + s[end:], value


def replace_span(s, start_anchor, end_anchor, new):
    i = s.find(start_anchor)
    assert i >= 0, 'start anchor missing: ' + start_anchor[:70]
    j = s.find(end_anchor, i)
    assert j >= 0, 'end anchor missing: ' + end_anchor[:70]
    return s[:i] + new + s[j + len(end_anchor):]


def apply_world_scale(s1, s2):
    s1 = rep(s1, 'const FIELD014B=100;', FIELD)
    s1 = rep(s1, "for(let x=18;x<96;x+=11)for(let z=18;z<96;z+=11)",
             "for(let x=18;x<fieldSizeD26('sea')-4;x+=11)for(let z=18;z<fieldSizeD26('sea')-4;z+=11)")
    s1 = rep(s1, "let nx=clamp(x+vx*dt,.45,FIELD014B-.45),nz=clamp(z+vz*dt,.45,FIELD014B-.45);",
             "let nx=clamp(x+vx*dt,.45,fieldSizeD26(S.zone)-.45),nz=clamp(z+vz*dt,.45,fieldSizeD26(S.zone)-.45);")
    s1 = rep(s1, "const clamp=v=>Math.max(.45,Math.min(FIELD014B-.45,v));",
             "const clamp=(v,zone)=>Math.max(.45,Math.min(fieldSizeD26(zone)-.45,v));")
    s1 = rep(s1, "const nx=Math.min(bound,clamp(x+dx/n*3.7*dt)),nz=Math.min(bound,clamp(z+dz/n*3.7*dt));",
             "const nx=Math.min(bound,clamp(x+dx/n*3.7*dt,zone)),nz=Math.min(bound,clamp(z+dz/n*3.7*dt,zone));")
    s1 = rep(s1, "const bound=zone==='museum'?11.55:FIELD014B-.45;", "const bound=fieldSizeD26(zone)-.45;")
    s1 = rep(s1, "S.x=Math.max(.45,Math.min(S.zone==='museum'?11.55:FIELD014B-.45,S.x));S.z=Math.max(.45,Math.min(S.zone==='museum'?11.55:FIELD014B-.45,S.z));",
             "S.x=Math.max(.45,Math.min(fieldSizeD26(S.zone)-.45,S.x));S.z=Math.max(.45,Math.min(fieldSizeD26(S.zone)-.45,S.z));")
    s1 = rep(s1, "S.zone==='museum'?12:FIELD014B", "fieldSizeD26(S.zone)", 2)
    s1 = rep(s1, "extent=S.zone==='museum'?12:24", "extent=S.zone==='museum'?12:36")
    s1 = rep(s1, "Math.min(FIELD014B-extent,S.x-extent/2)", "Math.min(fieldSizeD26(S.zone)-extent,S.x-extent/2)")
    s1 = rep(s1, "Math.min(FIELD014B-extent,S.z-extent/2)", "Math.min(fieldSizeD26(S.zone)-extent,S.z-extent/2)")
    s1 = rep(s1, "scale=Math.min(cw/25,ch/14.5)", "scale=Math.min(cw/34,ch/19)")
    s1 = rep(s1, "Land.visible(S.zone,S.x,S.z,27)", "Land.visible(S.zone,S.x,S.z,42)")
    s1 = rep(s1, "let x=S.x,z=S.z;circle(x,.02,z,.42",
             "let x=S.x,z=S.z;const [tpx,tpy]=proj(x,0,z),hs=humanScaleD26(S.zone);ctx.save();ctx.translate(tpx,tpy);ctx.scale(hs,hs);ctx.translate(-tpx,-tpy);circle(x,.02,z,.42")
    s1 = rep(s1, "emoji(x,1.58,z,'▼',.6)}}});", "emoji(x,1.58,z,'▼',.6)}ctx.restore()}});")

    s2 = rep(s2, "let previewQueue11=null,creatureSurface015D=false;function mesh(m,x,y,z,w,h,d,c,R=unit){",
             "let humanTransformD26=null;let previewQueue11=null,creatureSurface015D=false;function mesh(m,x,y,z,w,h,d,c,R=unit){if(humanTransformD26){const [ax,ay,az,k]=humanTransformD26;x=ax+(x-ax)*k;y=ay+(y-ay)*k;z=az+(z-az)*k;w*=k;h*=k;d*=k;}")
    s2 = rep(s2, "boots=false,suit=false}){let step=walking",
             "boots=false,suit=false,fieldScale=1}){const priorD26=humanTransformD26;humanTransformD26=fieldScale===1?null:[x,y,z,fieldScale];try{let step=walking")
    s2 = rep(s2, "\n}\nfunction doctorModel(t,x,z,y=0,heading=0){human(t,{x,y,z,heading,doctor:true,skin:'#e0ad83'})}",
             "\n}finally{humanTransformD26=priorD26}}\nfunction doctorModel(t,x,z,y=0,heading=0,fieldScale=1){human(t,{x,y,z,heading,doctor:true,skin:'#e0ad83',fieldScale})}")
    s2 = rep(s2, "boots:S.equipped.boots,suit:S.equipped.suit})}",
             "boots:S.equipped.boots,suit:S.equipped.suit,fieldScale:humanScaleD26(S.zone)})}")
    s2 = rep(s2, "Math.min(4,gx+1)", "Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gx+1)")
    s2 = rep(s2, "Math.min(4,gz+1)", "Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gz+1)")
    s2 = rep(s2, "Math.min(19,ix+1)", "Math.min(Math.ceil(fieldSizeD26(zone)/5)-1,ix+1)")
    s2 = rep(s2, "Math.min(19,iz+1)", "Math.min(Math.ceil(fieldSizeD26(zone)/5)-1,iz+1)")
    s2 = rep(s2, "Math.min(32,Math.floor(S.x/3)+4)", "Math.min(Math.floor((fieldSizeD26(zone)-2.2)/3),Math.floor(S.x/3)+4)")
    s2 = rep(s2, "Math.min(32,Math.floor(S.z/3)+4)", "Math.min(Math.floor((fieldSizeD26(zone)-2.2)/3),Math.floor(S.z/3)+4)")
    s2 = rep(s2, "Math.min(12,gx+radius)", "Math.min(Math.ceil(fieldSizeD26(zone)/8)-1,gx+radius)")
    s2 = rep(s2, "Math.min(12,gz+radius)", "Math.min(Math.ceil(fieldSizeD26(zone)/8)-1,gz+radius)")
    s2 = rep(s2, "wx>99.5||wz>99.5", "wx>fieldSizeD26(zone)-.5||wz>fieldSizeD26(zone)-.5")
    s2 = rep(s2, "let target=[x,y+.83,z],desired=[x+Math.sin(angle)*5.9,y+(sea?3:2.8),z+Math.cos(angle)*5.9]",
             "let museum=zone==='museum',k=humanScaleD26(zone),radius=museum?5.9:8.4;let target=[x,y+.83*k,z],desired=[x+Math.sin(angle)*radius,y+(museum?2.8:sea?4.2:4.5),z+Math.cos(angle)*radius]")
    s2 = rep(s2, "Land.visible(zone,x,z,8)", "Land.visible(zone,x,z,12)")
    s2 = rep(s2, "vp=camera(eye,[S.x,y+.83,S.z],w/h)", "vp=camera(eye,[S.x,y+.83*humanScaleD26(zone),S.z],w/h)")
    s2 = rep(s2, "shadowAt013(5.85,6.55,.6,.42,zone);doctorModel(t,5.85,6.55,0,.4);shadowAt013(S.x,S.z,.65,.45,zone)",
             "shadowAt013(5.85,6.55,.6*humanScaleD26(zone),.42*humanScaleD26(zone),zone);doctorModel(t,5.85,6.55,0,.4,humanScaleD26(zone));shadowAt013(S.x,S.z,.65*humanScaleD26(zone),.45*humanScaleD26(zone),zone)")
    s2 = rep(s2, "if(hit!==null){fraction=Math.min(fraction,Math.max(.08,hit-.045));solid++}",
             "if(hit!==null){fraction=Math.min(fraction,Math.max(.08,hit-.045));solid++}fraction=Math.max(fraction,.42)")
    s2 = rep(s2, "if(Math.hypot(x-S.x,z-S.z)>17)continue;mesh(A006['cliff-corner-rock']",
             "if(x>=fieldSizeD26(zone)||z>=fieldSizeD26(zone)||Math.hypot(x-S.x,z-S.z)>17)continue;mesh(A006['cliff-corner-rock']")
    return s1, s2


def apply_layout(s1):
    s1 = rep(s1, '/* No.007: deterministic environment geometry and collision proxies, fictional game units. */\nconst Land=(()=>{\n',
             '/* No.007: deterministic environment geometry and collision proxies, fictional game units. */\n' + DIST +
             '\nconst Land=(()=>{\n')
    matches = list(re.finditer(r'const layouts=\{([^}]*)\};', s1))
    assert len(matches) == 1, len(matches)
    m = matches[0]
    keys = m.group(1)
    s1 = s1[:m.start()] + ('const layouts={' + keys + '};if(releaseD18===\'development\')Object.assign(layouts,{asia_east:[],asia_southeast:[],asia_coast:[],amazon:[],australia:[]});') + s1[m.end():]
    s1 = rep(s1, " function add(zone,kind,x,z,w,d,h){let r=Math.hypot(w,d)/2;if(!safe(zone,x,z,r))return;",
             " function add(zone,kind,x,z,w,d,h,force=false){let r=Math.hypot(w,d)/2;if(!force&&!safe(zone,x,z,r))return;")
    s1 = rep(s1, " // No.014-B: generated accessible districts, respecting the old 12 m square.\n for(const zone of Object.keys(layouts))for(let gx=16;gx<96;gx+=8)for(let gz=16;gz<96;gz+=8){\n  if(Math.abs(gx-52)<5||Math.abs(gz-52)<5)continue;",
             " // D26: field labs, rescue posts and supply posts at district centres; the base camp keeps\n"
             " // the doctor, the museum entrance and the first supply box.\n"
             " for(const zone of Object.keys(layouts))if(isLand(zone))for(const [i,d] of districtList26(zone).entries()){\n"
             "  if(d.kind==='supply')continue;add(zone,d.kind,d.x,d.z,3.4,3.0,3.2+(i%3)*.3,true);}\n"
             " // No.014-B: generated districts across the whole field, clear of the district centres.\n"
             " for(const zone of Object.keys(layouts))for(let gx=16;gx<fieldSizeD26(zone)-4;gx+=8)for(let gz=16;gz<fieldSizeD26(zone)-4;gz+=8){\n"
             "  if(districtList26(zone).some(d=>Math.hypot(gx-d.x,gz-d.z)<10))continue;\n"
             "  if(Math.abs(gx-52)<5||Math.abs(gz-52)<5)continue;")
    s1 = rep(s1, " const props=zone=>layouts[zone]||[];\n const hit=(zone,x,z)=>props(zone).some(o=>Math.abs(x-o.x)<o.w/2+.21&&Math.abs(z-o.z)<o.d/2+.21);",
             " const props=zone=>layouts[zone]||[];\n"
             " /* D26: uniform grid (8m cells) so hit/visible/proximity queries touch only local props. */\n"
             " const GRID=8,grids=new Map();\n"
             " const gridFor=zone=>{let g=grids.get(zone);if(g)return g;g=new Map();const put=(o,cx,cz)=>{const k=cx+','+cz;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(o)};for(const o of props(zone)){put(o,Math.floor(o.x/GRID),Math.floor(o.z/GRID));if(o.w>=GRID||o.d>=GRID)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j)put(o,Math.floor(o.x/GRID)+i,Math.floor(o.z/GRID)+j)}grids.set(zone,g);return g};\n"
             " const hit=(zone,x,z)=>{const g=gridFor(zone),cx=Math.floor(x/GRID),cz=Math.floor(z/GRID);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const list=g.get((cx+i)+','+(cz+j));if(!list)continue;for(const o of list)if(Math.abs(x-o.x)<o.w/2+.21&&Math.abs(z-o.z)<o.d/2+.21)return true}return false};")
    s1 = rep(s1, "const score=(a,b)=>props(zone).reduce((s,o)=>s+Math.max(0,Math.min(o.w/2+.21-Math.abs(a-o.x),o.d/2+.21-Math.abs(b-o.z))),0);",
             " const score=(a,b)=>{const g=gridFor(zone),cx=Math.floor(a/GRID),cz=Math.floor(b/GRID);let s=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const list=g.get((cx+i)+','+(cz+j));if(!list)continue;for(const o of list)s+=Math.max(0,Math.min(o.w/2+.21-Math.abs(a-o.x),o.d/2+.21-Math.abs(b-o.z)))}return s};")
    s1 = rep(s1, " const visible=(zone,x,z,r=10)=>props(zone).filter(o=>Math.hypot(o.x-x,o.z-z)<r);",
             " const visible=(zone,x,z,r=10)=>{const g=gridFor(zone),out=[],n=Math.ceil(r/GRID),cx=Math.floor(x/GRID),cz=Math.floor(z/GRID);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const list=g.get((cx+i)+','+(cz+j));if(!list)continue;for(const o of list)if(Math.hypot(o.x-x,o.z-z)<r)out.push(o)}return out};")
    s1 = rep(s1, " return {props,hit,step,path,visible};",
             " return {props,hit,step,path,visible,gridSize:zone=>({cells:grids.get(zone)?.size||0,props:props(zone).length})};")
    s1 = rep(s1, "const fieldEntriesD18=zone=>asiaZonesD18.has(zone)?(releaseD18==='development'?asiaStationsD18.filter(e=>e.zone===zone):[]):entries.filter(e=>e.zone===zone);",
             "let zoneIndexD26=null,zoneIndexLen=-1;\n"
             "function zoneEntriesD26(zone){if(!zoneIndexD26||zoneIndexLen!==entries.length){zoneIndexD26=new Map();zoneIndexLen=entries.length;for(const e of entries){let l=zoneIndexD26.get(e.zone);if(!l)zoneIndexD26.set(e.zone,l=[]);l.push(e)}}return zoneIndexD26.get(zone)||[]}\n"
             "let selfEntriesD26={},selfLenD26=-1;\n"
             "function selfEntriesForD26(zone){if(selfLenD26!==entries.length){selfEntriesD26={};selfLenD26=entries.length}let l=selfEntriesD26[zone];if(!l)l=selfEntriesD26[zone]=zoneEntriesD26(zone).filter(e=>selfScenes[e.id]);return l}\n"
             "const fieldEntriesD18=zone=>asiaZonesD18.has(zone)?(releaseD18==='development'?asiaStationsD18.filter(e=>e.zone===zone):[]):zoneEntriesD26(zone);")
    s1 = rep(s1, "let r=isSea(S.zone)?(e.icon==='🪼'?.45:e.icon==='🐙'?.18:.52):.26;e.x=x+Math.sin(a)*r;e.z=z+Math.cos(a)*r}}",
             "let r=isSea(S.zone)?(e.icon==='🪼'?.45:e.icon==='🐙'?.18:.52):.26;const nx=x+Math.sin(a)*r,nz=z+Math.cos(a)*r;if(isSea(S.zone)?!Ocean.hit(nx,nz,0):!Land.hit(e.zone,nx,nz)){e.x=nx;e.z=nz}}}")
    s1 = rep(s1, "for(const e of entries){if(e.zone!==S.zone||e.id==='habu')continue;",
             "for(const e of zoneEntriesD26(S.zone)){if(e.id==='habu')continue;")
    s1 = rep(s1, "const e=isSea(S.zone)?entries.filter(e=>e.zone===S.zone&&selfScenes[e.id]).sort((a,b)=>Ocean.hazardDistance(a,S.x,S.z)-Ocean.hazardDistance(b,S.x,S.z))[0]:near();",
             "const e=isSea(S.zone)?selfEntriesForD26(S.zone).slice().sort((a,b)=>Ocean.hazardDistance(a,S.x,S.z)-Ocean.hazardDistance(b,S.x,S.z))[0]:near();")
    s1 = replace_span(s1, "let best=null,score=-1;for(let x=.8;x<=11.2;x+=.4)", "throw Error('No clear position '+r.id);", "const best=placeD26(r.zone,r.id);")
    s1 = replace_span(s1, "\n let best=null,score=-1;\n for(let x=.8;x<=11.2;x+=.4)", "throw Error('No009 position '+id);", "const best=placeD26(zone,id);")
    s1 = replace_span(s1, "let best=null,score=-1;for(let x=12;x<=24;x+=.6)", "throw Error('D15 position '+id);", "const best=placeD26('mainland',id);")
    s1 = replace_span(s1, "let best=null,score=-1;for(let x=12;x<=46;x+=1)", "throw Error('D16 position '+id);", "const best=placeD26(zone,id);")
    s1 = replace_span(s1, "let best=null,score=-1;\n for(let x=8;x<=93;x+=2)", "throw Error('D17 placement '+id);", "const best=placeD26('mainland',id);")
    s1 = replace_span(s1, " const spots=[[9,9]", "throw Error('Asia research placement '+e.id);",
                      " const [x,z]=placeD26(e.zone,e.id);e.x=x;e.z=z;")
    return s1


def apply_render_extras(s1, s2):
    s1 = rep(s1, "let [sx,sz]=Z.supply;if(S.zone!=='museum'&&!S.usedBoxes.includes(S.zone))objs.push({x:sx,z:sz,draw:()=>{",
             "for(const p of districtList26(S.zone))if(p.kind==='supply'&&Math.hypot(p.x-S.x,p.z-S.z)<20)objs.push({x:p.x,z:p.z,draw:()=>{box(p.x-.35,p.z-.35,.7,.48,.7,'#f0cf80','#a26b36','#c58c46');emoji(p.x,.75,p.z,'✚',.7)}});\n"
             "let [sx,sz]=Z.supply;if(S.zone!=='museum'&&!S.usedBoxes.includes(S.zone))objs.push({x:sx,z:sz,draw:()=>{")
    s1 = rep(s1, "if(!S.usedBoxes.includes(S.zone)&&visible(sx,sz)){",
             "for(const p of districtList26(S.zone))if(visible(p.x,p.z)){mc.fillStyle=p.kind==='lab'?'#8fd0e8':p.kind==='clinic'?'#ff9d9d':p.kind==='supply'?'#e8d79a':'#9fd7c7';mc.fillRect(px(p.x)-2,pz(p.z)-2,4,4)}\n if(!S.usedBoxes.includes(S.zone)&&visible(sx,sz)){")
    s2 = rep(s2, "if(zone!=='museum'&&!asiaZonesD18.has(zone)&&!S.usedBoxes.includes(zone)){box(sx,.25,sz,.65,.5,.65,'#d7ab60');box(sx,.52,sz,.68,.08,.68,'#f5d994')}",
             "if(zone!=='museum'&&!asiaZonesD18.has(zone)&&!S.usedBoxes.includes(zone)){box(sx,.25,sz,.65,.5,.65,'#d7ab60');box(sx,.52,sz,.68,.08,.68,'#f5d994')}\n"
             "for(const p of districtList26(zone))if(p.kind==='supply'&&Math.hypot(p.x-S.x,p.z-S.z)<26){box(p.x,.25,p.z,.65,.5,.65,'#d7ab60');box(p.x,.52,p.z,.68,.08,.68,'#f5d994')}")
    s2 = rep(s2, "e.id==='seasnake'?.85:e.id.startsWith('d20_')?.55", "e.id==='seasnake'?.85:e.id==='star'?.62:e.id.startsWith('d20_')?.55")
    s2 = rep(s2, "const victim=keys.filter(k=>scans015D4[k].ready||scans015D4[k].error).sort((a,b)=>(wildUsedD14[a]||0)-(wildUsedD14[b]||0))[0];if(!victim)return false;",
             "const victim=keys.filter(k=>scans015D4[k].ready||scans015D4[k].error).sort((a,b)=>(wildUsedD14[a]||0)-(wildUsedD14[b]||0))[0]||keys.sort((a,b)=>(wildUsedD14[a]||0)-(wildUsedD14[b]||0))[0];if(!victim)return false;")

    return s1, s2


def apply_lazy_decls(s1, s2):
    """Declare the payload containers, add init functions and null guards."""
    out = ['/* No.015-D26: curriculum + question bank payload (100 lessons / 412 questions).\n'
           '   Loaded before app/main.js; classic scripts share one global lexical scope. */']
    for anchor, name in CURRICULUM_NAMES:
        i = s1.find(anchor)
        assert i >= 0 and s1.count(anchor) == 1, anchor
        end = stmt_end(s1, i)
        out.append(s1[i:end])
        s1 = s1[:i] + s1[end:]
    curriculum = '\n'.join(out) + '\n'

    # render script: payload containers
    s2, scan_data = take(s2, 'const scanData015D4=', 'scanData015D4')
    s2, imported = take(s2, 'const importedData015D3=', 'importedData015D3')
    s2, assets9 = take(s2, 'const assets9Data=', 'assets9Data')
    s2, assets8 = take(s2, 'const assets8Data=', 'assets8Data')
    s2, atlas = take(s2, 'const atlasImages9=', 'atlasImages9')
    s2, moss = take(s2, 'const mossRocksF=', 'mossRocksF', '[]')
    depth, quote, endm = 0, None, 0
    for endm, ch in enumerate(moss):
        if quote:
            if ch == '\\':
                continue
            if ch == quote:
                quote = None
        elif ch in '"\'':
            quote = ch
        elif ch == '[':
            depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0:
                break
    moss_lit, moss_map = moss[:endm + 1], moss[endm + 1:]
    s2, nature = take(s2, 'const natureDataG=', 'natureDataG')
    s2, island_a = take(s2, 'const islandTreeI=', 'islandTreeI')
    s2, island_b = take(s2, 'const islandTreeIB=', 'islandTreeIB')
    s2, wild = take(s2, 'const wildData015D6=', 'wildData015D6')
    # wild extras
    s2, extra = cut_all(s2, 'Object.assign(wildData015D6,')
    extra_lits = []
    for st in extra:
        lit = obj_literal(st)
        if lit.strip() == '{}':
            continue
        extra_lits.append(lit)
    s2, _ = cut_all(s2, 'Object.assign(scanData015D4,Object.fromEntries(Object.entries(wildData015D6)')

    # derived structures -> init functions
    s2 = rep(s2, 'let scans015D4={},scanDraws015D4=0,scanTriangles015D4=0,scanNames015D4=Object.keys(scanData015D4).sort();',
             'let scans015D4={},scanDraws015D4=0,scanTriangles015D4=0,scanNames015D4=[];')
    s2 = rep(s2, '\ninitScans015D4();\n',
             '\nfunction d26InitScans(){scanNames015D4=Object.keys(scanData015D4).filter(n=>!n.startsWith(\'wild-\')).sort();initScans015D4(scanNames015D4)}\n'
             'function d26InitWild(){Object.assign(scanData015D4,Object.fromEntries(Object.entries(wildData015D6).map(([k,d])=>[\'wild-\'+k,d])))}\n')
    s2 = rep(s2, 'const importedMeshes015D3=Object.fromEntries(Object.entries(importedData015D3).map(([name,d])=>[name,Array.from({length:d.frames},(_,f)=>d.groups.map(g=>meshPose015D3(g,f,name)))]));',
             'let importedMeshes015D3={};function d26InitImported(){importedMeshes015D3=Object.fromEntries(Object.entries(importedData015D3).map(([name,d])=>[name,Array.from({length:d.frames},(_,f)=>d.groups.map(g=>meshPose015D3(g,f,name)))]))}')

    # guards
    s2 = rep(s2, " const key='nature-g-'+family,d=natureDataG[family],g=d.groups[id];",
             " const key='nature-g-'+family,d=natureDataG[family];if(!d)return false;const g=d.groups[id];")
    s2 = rep(s2, "function natureRockG(x,z,w,h,d){if(Math.hypot(x-S.x,z-S.z)>7)return false;const id=Math.floor(rnd013(x*31+z*19)*6),g=natureDataG.rock.groups[id],s=g.span;",
             "function natureRockG(x,z,w,h,d){if(Math.hypot(x-S.x,z-S.z)>7||!natureDataG.rock)return false;const id=Math.floor(rnd013(x*31+z*19)*6),g=natureDataG.rock.groups[id],s=g.span;")
    s2 = rep(s2, "function natureFernG(x,z,h,angle){const id=Math.floor(rnd013(x*17+z*31)*4),s=natureDataG.fern.groups[id].span;",
             "function natureFernG(x,z,h,angle){if(!natureDataG.fern)return false;const id=Math.floor(rnd013(x*17+z*31)*4),s=natureDataG.fern.groups[id].span;")
    s2 = rep(s2, " const variant=(Math.abs(Math.floor(x*31+z*17))%2===0)?'02':'01';const tree=variant==='02'?islandTreeIB:islandTreeI;",
             " const variant=(Math.abs(Math.floor(x*31+z*17))%2===0)?'02':'01';const tree=variant==='02'?islandTreeIB:islandTreeI;if(!Object.keys(tree).length)return false;")
    s2 = rep(s2, "function atlasDraw9(name,x,y,z,w,h,d,angle){const a=assets9Data[name];if(!gl||previewMode||outside8({radius8:1.5},x,y,z,w,h,d))return false;",
             "function atlasDraw9(name,x,y,z,w,h,d,angle){const a=assets9Data[name];if(!a||!gl||previewMode||outside8({radius8:1.5},x,y,z,w,h,d))return false;")
    s2 = rep(s2, "function drawAsset9(name,x,y,z,size,angle=0,t=0){const d=assets9Data[name];if(d.atlasKey)",
             "function drawAsset9(name,x,y,z,size,angle=0,t=0){const d=assets9Data[name];if(!d)return false;if(d.atlasKey)")
    s2 = rep(s2, "const n=['houseH','houseI','houseA'][Math.abs(Math.floor(o.x/8+o.z/8))%3],d=assets9Data[n];return atlasDraw9(",
             "const n=['houseH','houseI','houseA'][Math.abs(Math.floor(o.x/8+o.z/8))%3],d=assets9Data[n];if(!d)return false;return atlasDraw9(")
    s2 = rep(s2, "function placeAsset8(name,x,y,z,height,angle=0){let d=assets8Data[name];if(!assets8Cache[name])",
             "function placeAsset8(name,x,y,z,height,angle=0){let d=assets8Data[name];if(!d)return;if(!assets8Cache[name])")
    s2 = rep(s2, "function drawImported015D3(name,x,y,z,scale,angle,frame=0){for(const {m,c} of importedMeshes015D3[name][frame])",
             "function drawImported015D3(name,x,y,z,scale,angle,frame=0){const im=importedMeshes015D3[name];if(!im)return false;for(const {m,c} of im[frame])")
    s2 = rep(s2, "const d=importedData015D3.fish,frame=", "const d=importedData015D3.fish;if(!d)return;const frame=")
    s2 = rep(s2, "h/Math.max(.22,assets9Data[n].span[1])", "h/Math.max(.22,assets9Data[n]?.span[1]||1)")
    s2 = rep(s2, "h/Math.max(.4,importedData015D3[name].span[1])", "h/Math.max(.4,importedData015D3[name]?.span[1]||1)")
    s2 = rep(s2, "H/importedData015D3[name].span[1]", "H/(importedData015D3[name]?.span[1]||1)")
    return s1, s2, curriculum, {
        'data/scans.js': ('scans', [scan_data]),
        'data/imported.js': ('imported', [imported]),
        'data/assets9.js': ('assets9', [assets9]),
        'data/assets8.js': ('assets8', [assets8]),
        'data/atlas.js': ('atlas', [atlas]),
        'data/meshes.js': ('meshesRaw', [moss_lit]),
        'data/nature.js': ('nature', [nature]),
        'data/islands.js': ('islands', [island_a, island_b]),
        'data/wild.js': ('wild', [wild] + extra_lits),
        '_moss_map': moss_map,
    }


def extract_textures(s2):
    i = s2.find('Object.entries({"forest":')
    assert i > 0
    start = s2.find('{', i)
    end, depth, quote = start, 0, None
    while end < len(s2):
        c = s2[end]
        if quote:
            if c == '\\':
                end += 2
                continue
            if c == quote:
                quote = None
        elif c in '"\'':
            quote = c
        elif c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                break
        end += 1
    maps_lit = s2[start:end + 1]
    s2 = s2[:start] + 'TERRAIN_MAPS_D26' + s2[end + 1:]

    i = s2.find("if(gl){for(const d of [{key:'mossColor'")
    assert i > 0
    j = s2.find('{', i)
    depth, quote = 0, None
    k = j
    while k < len(s2):
        c = s2[k]
        if quote:
            if c == '\\':
                k += 2
                continue
            if c == quote:
                quote = None
        elif c in '"\'':
            quote = c
        elif c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                break
        k += 1
    total = k + 1
    block = s2[i:total]
    lit_start = block.find('[{key:')
    lit_end = block.find(']){', lit_start)
    tex_lit = block[lit_start:lit_end + 1]
    tail = '}gl.activeTexture(gl.TEXTURE0);}'
    assert block.endswith(tail), block[-80:]
    body = block[lit_end + len(']){'):-len(tail)]
    new_block = ('function initForestTex22(){if(!gl||forestTex22LoadedD26||!FOREST_TEX22.length)return;forestTex22LoadedD26=true;for(const d of FOREST_TEX22){'
                 + body + tail[:-1] + '}')
    s2 = s2[:i] + new_block + s2[total:]
    s2 = rep(s2, 'const forestTex22={},forestStatus22={ready:[],errors:[],active:false};',
             'const forestTex22={},forestStatus22={ready:[],errors:[],active:false};let FOREST_TEX22=[],forestTex22LoadedD26=false;')
    return s2, maps_lit, tex_lit


def data_file(kind, parts, star=None):
    lines = ['/* No.015-D26 payload file (generated by patches/no015-d26/build_d26.py). */']
    if kind == 'wild' and star:
        lines.append('window.d26Data.wild(' + star + ');')
    for p in parts:
        lines.append('window.d26Data.%s(%s);' % (kind, p))
    return '\n'.join(lines) + '\n'


def build_edition(root, edition, star_json):
    src = root / 'japan' / 'web' / 'index.html' if edition == 'japan' else root / 'development' / 'web' / 'index.html'
    html = src.read_text(encoding='utf-8')
    ms = list(re.finditer(r'<script(\s[^>]*)?>([\s\S]*?)</script>', html))
    assert len(ms) == 2
    head, s1, s2, tail = html[:ms[0].start()], ms[0].group(2), ms[1].group(2), html[ms[1].end():]
    s1, s2 = apply_world_scale(s1, s2)
    s1 = apply_layout(s1)
    s1, s2 = apply_render_extras(s1, s2)
    s2, tex_maps, tex_forest = extract_textures(s2)
    s1, s2, curriculum, calls = apply_lazy_decls(s1, s2)
    moss_map = calls.pop('_moss_map')
    s2 = rep(s2, '\n})();', BRIDGE.replace('{MOSS_MAP}', moss_map) + '\n})();')
    files = {}
    files['app/main.js'] = HEAD_COMMENT + s1
    files['app/render.js'] = HEAD_COMMENT + s2
    files['data/curriculum.js'] = curriculum
    files['data/terrain-maps.js'] = '/* D26: Japan field ground maps (forest/dirt/sand), needed at boot. */\nconst TERRAIN_MAPS_D26=' + tex_maps + ';\n'
    files['data/textures.js'] = '/* D26: forest material maps (albedo/normal/ORM), lazy. */\nconst FOREST_MAPS_D26=' + tex_forest + ';\nwindow.d26Data.forestTex(FOREST_MAPS_D26);\n'
    star = json.dumps(star_json, ensure_ascii=False) if star_json else None
    for fname, (kind, parts) in calls.items():
        files[fname] = data_file(kind, parts, star if kind == 'wild' else None)
    scripts = ('<script src="data/curriculum.js"></script>\n<script src="data/terrain-maps.js"></script>\n'
               '<script src="app/main.js"></script>\n<script src="app/render.js"></script>\n')
    files['index.html'] = head + scripts + tail
    return files


def main():
    base = BASE.resolve()
    out = OUT.resolve()
    assert not out.exists(), 'output exists: ' + str(out)
    manifest = json.loads((base / 'MANIFEST.json').read_text())
    for k, v in manifest.items():
        p = base / k
        assert p.is_file(), 'missing ' + k
        if p.suffix != '.html':
            import hashlib
            assert hashlib.sha256(p.read_bytes()).hexdigest() == v, 'base checksum ' + k
    import hashlib
    japan_sha = hashlib.sha256((base / 'japan/web/index.html').read_bytes()).hexdigest()
    dev_sha = hashlib.sha256((base / 'development/web/index.html').read_bytes()).hexdigest()
    assert japan_sha == '313c3967deb853e2fbc69462c8fa03921a876532fb2f7a411f676144b1eca2a8', japan_sha
    assert dev_sha == '8c500aae73f59fa5b9fe3e3073e3abc9a590344d459b652e4644630fb57e3315', dev_sha
    star_path = pathlib.Path(__file__).with_name('star-model.json')
    star = json.loads(star_path.read_text()) if star_path.exists() else None
    out.mkdir(parents=True)
    for edition, target in [('japan', out / 'japan' / 'web'), ('development', out / 'development' / 'web')]:
        files = build_edition(base, edition, star)
        for name, text in files.items():
            p = target / name
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(text, encoding='utf-8')
        shutil.copytree(base / ('japan/web/assets' if edition == 'japan' else 'development/web/assets'), target / 'assets', dirs_exist_ok=True)
        if edition == 'japan':
            iw = out / 'japan' / 'ios' / 'DokuDoc' / 'Web'
            shutil.copytree(target, iw, dirs_exist_ok=True)
    # ios project + docs + tests + patches
    for rel in ['japan/ios/DokuDoc.xcodeproj', 'japan/ios/DokuDoc', 'japan/ios/Tests', 'japan/ios/scripts',
                'japan/ios/ASSET-LICENSE-NOTES.md', 'japan/ios/ASSET-PROVENANCE.json', 'japan/ios/PRIVACY-DRAFT.md',
                'japan/ios/NO011-STATUS.md', 'japan/ios/TEST-SAVESTORE011.txt', 'japan/ios/TESTFLIGHT-HANDOFF.md']:
        srcp = base / rel
        dstp = out / rel
        if rel in ('japan/ios/DokuDoc',):
            # copy everything except Web (already written with the split payload)
            for item in srcp.iterdir():
                if item.name == 'Web':
                    continue
                d = dstp / item.name
                if item.is_dir():
                    shutil.copytree(item, d, dirs_exist_ok=True)
                else:
                    d.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(item, d)
        elif not srcp.exists():
            continue
        elif srcp.is_dir():
            shutil.copytree(srcp, dstp, dirs_exist_ok=True)
        else:
            dstp.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(srcp, dstp)
    for ed in ['japan', 'development']:
        tf = pathlib.Path(__file__).with_name('test_d26.py')
        if tf.exists():
            shutil.copy2(tf, out / ed / 'web' / 'test_d26.py')
            if ed == 'japan':
                shutil.copy2(tf, out / 'japan' / 'ios' / 'DokuDoc' / 'Web' / 'test_d26.py')
    (out / 'tests').mkdir(exist_ok=True)
    (out / 'tests' / 'README.md').write_text(
        '# D26 test suites\n'
        '- `web/test_d26.py` is the D26 suite: 100 topics / 412 questions, every site and every answer,'
        ' world extents, boundary clamp, district spread, split/lazy payload, onihitode model, quality guard.'
        ' Run `python3 test_d26.py <port> japan` from `japan/web` (or `... dev` from `development/web`).'
        ' It needs Playwright Chromium and a local HTTP server it starts itself.\n'
        '- The D23/D24 `test_d20.py` / `test_d21.py` loaded the page with `set_content` and assumed one inline'
        ' script; their assertions (412 questions, mastery, zone textures) now live in `test_d26.py`.\n')
    doc = pathlib.Path(__file__).resolve().parents[2] / 'docs' / 'NO015-D26.md'
    if doc.exists():
        (out / 'NO015-D26.md').write_text(doc.read_text(encoding='utf-8'), encoding='utf-8')
    pd = out / 'patches' / 'd26'
    pd.mkdir(parents=True, exist_ok=True)
    for f in ['build_d26.py', 'extract_lib.py', 'convert_glb.py', 'star-model.json', 'README.md', 'test_d26.py']:
        src_f = pathlib.Path(__file__).parent / f
        if src_f.exists():
            shutil.copy2(src_f, pd / f)
    # manifest
    entries = {}
    for p in sorted(out.rglob('*')):
        if p.is_file():
            entries[str(p.relative_to(out))] = hashlib.sha256(p.read_bytes()).hexdigest()
    (out / 'MANIFEST.json').write_text(json.dumps(entries, indent=2) + '\n')
    sizes = {str(p.relative_to(out)): p.stat().st_size for p in out.rglob('*') if p.is_file() and p.suffix in ('.html', '.js')}
    jw = out / 'japan' / 'web'
    boot = sum((jw / f).stat().st_size for f in ['data/curriculum.js', 'data/terrain-maps.js', 'app/main.js', 'app/render.js'])
    lazy = sum(p.stat().st_size for p in (jw / 'data').glob('*.js')) - (jw / 'data/curriculum.js').stat().st_size - (jw / 'data/terrain-maps.js').stat().st_size
    (out / 'README-D26.md').write_text(
        '# No.015-D26 (integrated D25 world scale, split payload, districts, culling)\n'
        '- `japan/web` and `japan/ios/DokuDoc/Web` are identical (index.html + app/ + data/ + assets/).\n'
        '- index.html: %d bytes (D23-D was 29,928,602 bytes). Scripts parsed before first paint: %d bytes'
        ' (curriculum + terrain maps + app/main.js + app/render.js). Deferred 3D payload: %d bytes in data/*.js,'
        ' loaded after first paint through `window.d26Data`.\n'
        '- The D25 world scale is part of `app/main.js` / `app/render.js`; `patches/no015-d25/apply_world_scale.mjs` is historical.\n'
        '- Fields: forest/sea/town/beach 160, mainland 240, Asia 320, museum 12; human/doctor 0.65 (museum 1).\n'
        '- Lesson placement, field labs, rescue posts and supply posts use the district plan (`window.districtsD26`,'
        ' `window.worldScaleD26`). Props use an 8m spatial grid.\n'
        '- The crown-of-thorns starfish GLB was converted to the engine vertex format for the オニヒトデ lesson'
        ' (`patches/d26/star-model.json`, 977KB incl. 1024/512 maps).\n'
        '- Prior QA files describe earlier builds. Device QA, Xcode archive, signing and App Store Connect review are still pending.\n'
        % (sizes['japan/web/index.html'], boot, lazy))
    sizes = {str(p.relative_to(out)): p.stat().st_size for p in out.rglob('*') if p.is_file() and p.suffix in ('.html', '.js')}
    print(json.dumps({'out': str(out), 'files': len(entries), 'js': sizes}, indent=1))


if __name__ == '__main__':
    main()
