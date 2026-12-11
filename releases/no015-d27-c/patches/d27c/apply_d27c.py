#!/usr/bin/env python3
"""No.015-D27-C: apply the scenery / habitat / motion changes to the D27-B integration.

Edits app/render.js and app/main.js in place, rewrites index.html script order, and
mirrors japan/web into japan/ios/DokuDoc/Web. Deterministic: refuses to run twice
(every anchor must appear exactly once).
"""
import pathlib
import sys

REL = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d27-c')
WEB = REL / 'japan' / 'web'

RENDER = [
    # 1. vertex shader: crawl / swim / idle / threat modes (6-9)
    ("""p6.y+=.012*q*sin(t6*.45+a*5.);}world=""",
     """p6.y+=.012*q*sin(t6*.45+a*5.);}else if(wildMotion6>5.5&&wildMotion6<6.5){float r=length(p.xz),a=atan(p.z,p.x+.00001),q=smoothstep(.10,.50,r);p6.y+=q*.010*sin(t6*.5+r*6.-a*2.);p6.xz+=.012*q*vec2(sin(t6*.31+a*2.),cos(t6*.27-a*2.));}else if(wildMotion6>6.5&&wildMotion6<7.5){float q=smoothstep(-.5,.5,p.z),w=sin(t6*2.7-p.z*7.0);p6.x+=w*.055*(.25+.75*q);p6.z+=.012*sin(t6*1.3-p.z*4.);p6.y+=.008*sin(t6*1.9+p.z*3.);}else if(wildMotion6>7.5&&wildMotion6<8.5){float q=max(0.,p.y);p6.x+=q*q*.06*sin(t6*1.9+pos.x);p6.z+=q*q*.05*cos(t6*1.7+pos.z);p6.y+=.006*sin(t6*2.3);}else if(wildMotion6>8.5&&wildMotion6<9.5){float r=length(p.xz),q=1.-smoothstep(.05,.55,r),pulse=max(0.,sin(t6*1.7));p6.xz*=1.+q*.10*pulse;p6.y+=q*.03*pulse;}world="""),
    # 2. per-model motion mode
    ("""gl.uniform1f(loc.wildMotion6,name==="wild-octo"?1:name==="wild-jelly"?2:name==="wild-stone"?3:name==="wild-lion"?4:name==="wild-star"?5:name==="wild-ok_canetoad"?3:0);""",
     """gl.uniform1f(loc.wildMotion6,motionMode27C(name.slice(5),Math.hypot(x-S.x,z-S.z)<2.6));"""),
    # 2b. only the nearest GLB model is attempted per frame
    ("""if(wildDraws015D6===0&&ensureWildD14(key)){""", """if(wildTries015D6===0&&(wildTries015D6=1)&&ensureWildD14(key)){"""),
    # 3. procedural models: whole-body rotation, bob and breathing scale
    ("""function detailed015D(e,t,x=e.x,z=e.z,y=0){const type=modelTypes[e.id],p=(a,b,c)=>[x+a,y+b,z+c],""",
     """function detailed015D(e,t,x=e.x,z=e.z,y=0){const type=modelTypes[e.id],mv=motionV27C(e,t),p=(a,b,c)=>[x+(mv.ca*a-mv.sa*c)*mv.s,y+mv.bob+b*mv.s,z+(mv.sa*a+mv.ca*c)*mv.s],"""),
    # 4. creature(): ground height + slow heading drift for GLB models
    ("""let y=S.zone==='museum'?.77:e.habitatD27?.mode==='exhibit'?.44:isSea(S.zone)?Ocean.creatureY(e):0;detailed(e.research?{...e,id:e.model}:e,t,e.x,e.z,y);box(e.x,1.55+y,e.z,.12,.12,.12,S.master.includes(e.id)?'#a9e66d':'#ffe49a')""",
     """let y=S.zone==='museum'?.77:e.habitatD27?.mode==='exhibit'?.44:isSea(S.zone)?Ocean.creatureY(e):groundY27C(S.zone,e.x,e.z);detailed(e.research?{...e,id:e.model}:e,t,e.x,e.z,y);box(e.x,1.55+y,e.z,.12,.12,.12,S.master.includes(e.id)?'#a9e66d':'#ffe49a')"""),
    ("""const lift=e.id==='jelly'?.10+.04*Math.sin(t*.003):e.id==='lion'?.10+.035*Math.sin(t*.002):0,angle=e.id==='octo'?.12*Math.sin(t*.0015):e.id==='lion'?.20*Math.sin(t*.0012):0;""",
     """const lift=e.id==='jelly'?.10+.04*Math.sin(t*.003):e.id==='lion'?.10+.035*Math.sin(t*.002):0,angle=(e.id==='octo'?.12*Math.sin(t*.0015):e.id==='lion'?.20*Math.sin(t*.0012):0)+motionAngle27C(e.id,t);"""),
    # 5. avatar / camera follow the relief
    ("""function avatar(t){let sea=isSea(S.zone),y=sea?Ocean.height():0;""",
     """function avatar(t){let sea=isSea(S.zone),y=sea?Ocean.height():groundY27C(S.zone,S.x,S.z);"""),
    ("""let zone=S.zone,Z=zones[zone],sea=isSea(zone),y=sea?Ocean.height():0;""",
     """let zone=S.zone,Z=zones[zone],sea=isSea(zone),y=sea?Ocean.height():groundY27C(zone,S.x,S.z);"""),
    # 6. player shadow sits on the ground
    ("""function shadowAt013(x,z,w,d,zone){let blend""", """function shadowAt013(x,z,w,d,zone,y=.019){let blend"""),
    ("""mesh(shadow013,x,.019,z,w,1,d,""", """mesh(shadow013,x,y,z,w,1,d,"""),
    ("""shadowAt013(S.x,S.z,.65*humanScaleD26(zone),.45*humanScaleD26(zone),zone)""",
     """shadowAt013(S.x,S.z,.65*humanScaleD26(zone),.45*humanScaleD26(zone),zone,groundY27C(zone,S.x,S.z)+.019)"""),
    # 7. ground texture fades out later so the new relief reads at range
    ("""float fade21=1.-smoothstep(10.,24.,dist);""", """float fade21=1.-smoothstep(14.,42.,dist);"""),
    # 8. scenery calls
    ("""terrain014B(zone);if(S.x<27&&S.z<27)scenery013(zone,sea,t);""",
     """sceneReset27C();terrainD27C(zone);if(S.x<27&&S.z<27)scenery013(zone,sea,t);"""),
    ("""fieldDetailD20(zone,t);grassDraws10=0;groundCover10(zone);decor015C2(zone);""",
     """fieldDetailD20(zone,t);grassDraws10=0;groundCover10(zone);decor015C2(zone);logsD27C(zone,t);understory27C(zone,t);waterD27C(zone,t);propsDetail27C(zone,t);"""),
    # 8b. lazy scenery payload (CC0 props + ground materials) joins the data bridge
    ("""wild:v=>{Object.assign(wildData015D6,v);d26InitWild()},""",
     """wild:v=>{Object.assign(wildData015D6,v);d26InitWild()},
 props27c:v=>{Object.assign(scanData015D4,v);bound=null},"""),
    # 8c. keep grass, ferns and floor blades out of the new water
    ("""if(dist>10||dist<.75||(!sea&&(Land.path(zone,x,z)||Land.hit(zone,x,z)||Math.hypot(x-5.85,z-6.55)<1.1))||""",
     """if(dist>10||dist<.75||(!sea&&(Land.path(zone,x,z)||Land.hit(zone,x,z)||water27C(zone,x,z)||Math.hypot(x-5.85,z-6.55)<1.1))||"""),
    ("""if(Land.path(zone,wx,wz)||Land.hit(zone,wx,wz)||entries.some(e=>e.zone===zone&&Math.hypot(e.x-wx,e.z-wz)<.8)""",
     """if(Land.path(zone,wx,wz)||Land.hit(zone,wx,wz)||water27C(zone,wx,wz)||entries.some(e=>e.zone===zone&&Math.hypot(e.x-wx,e.z-wz)<.8)"""),
    ("""(!sea&&(Land.hit(zone,wx,wz)||Land.path(zone,wx,wz)))""",
     """(!sea&&(Land.hit(zone,wx,wz)||Land.path(zone,wx,wz)||water27C(zone,wx,wz)))"""),
    # 8d. mossRockF ran before the lazy mesh payload arrived: guard the lookup
    ("""function mossRockF(x,z,w,h,d){if(natureRockG(x,z,w,h,d))return;let id=Math.min(1,Math.floor(rnd013(x*31+z*19)*2));for(const p of mossRocksF[id])""",
     """function mossRockF(x,z,w,h,d){if(natureRockG(x,z,w,h,d))return;let id=Math.min(1,Math.floor(rnd013(x*31+z*19)*2));if(!mossRocksF[id])return;for(const p of mossRocksF[id])"""),
    # 9. one GLB attempt per frame (prevents the 3-model cache thrashing when reef species cluster)
    ("""wildDraws015D6=0;wildDrawNames015D6=[];""", """wildDraws015D6=0;wildDrawNames015D6=[];wildTries015D6=0;"""),
    # 10. fallen-log props draw nothing in landscape(): logsD27C owns them
    ("""const {x,z,w,d,h,kind}=o,dist10=Math.hypot(x-S.x,z-S.z);""",
     """const {x,z,w,d,h,kind}=o,dist10=Math.hypot(x-S.x,z-S.z);if(kind==='log'||kind==='mrock'||kind==='stump')continue;"""),
]

MAIN = [
    # 1. carve the water corridor, then append solid fallen logs as props
    (""" const props=zone=>layouts[zone]||[];""",
     """ // D27-C: carve the stream/pond corridor (props only, buildings are placed clear of it),
 // then append the fallen logs as solid, walk-around props (kind 'log').
 for(const zone of Object.keys(layouts)){
  const list=layouts[zone],pond=GEO27C.ponds[zone];
  for(let i=list.length-1;i>=0;i--){const o=list[i];if(['lab','clinic','supply','house'].includes(o.kind))continue;
   if(water27C(zone,o.x,o.z)||(pond&&Math.hypot(o.x-pond.x,o.z-pond.z)<pond.r+1.6))list.splice(i,1);}
  for(const l of logs27C(zone,list))list.push({kind:'log',x:l.x,z:l.z,w:Math.abs(Math.cos(l.a))*l.len+.5,d:Math.abs(Math.sin(l.a))*l.len+.5,h:.42,a:l.a,len:l.len,r:l.r});
  for(const b of stones27C(zone,list))list.push({kind:b.kind,x:b.x,z:b.z,w:b.w,d:b.d,h:b.h,a:b.a,stone:b.stone});
 }
 const props=zone=>layouts[zone]||[];"""),
    # 2. D27-C placement
    ("""applyHabitat27();""", """applyHabitat27C();"""),
    # 3. 2D ground: water tiles
    ("""let path=Land.path(S.zone,x+.5,z+.5);poly([[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]],path?(S.zone==='town'?'#747f7b':'#b7a17b'):(x+z)%2?Z.alt:Z.ground)""",
     """let path=Land.path(S.zone,x+.5,z+.5),w27=water27C(S.zone,x+.5,z+.5);poly([[x,0,z],[x+1,0,z],[x+1,0,z+1],[x,0,z+1]],w27?(w27.kind==='pond'||w27.kind==='stream'?'#3f7d7a':'#4b93a4'):path?(S.zone==='town'?'#747f7b':'#b7a17b'):(x+z)%2?Z.alt:Z.ground)"""),
    # 4. 2D props: logs
    ("""draw:()=>{if(['house','lab','clinic'].includes(kind)){box(x-w/2,z-d/2,w,h,d,'#b76646','#adad98','#e8d1ac');""",
     """draw:()=>{if(kind==='log'){const a=o.a||0,L=(o.len||2.4)*.5;box(x-Math.cos(a)*L,z-Math.sin(a)*L,.30,.26,.30,'#6b5133','#4b3a24','#6b5133');box(x+Math.cos(a)*L,z+Math.sin(a)*L,.30,.26,.30,'#6b5133','#4b3a24','#6b5133');return}if(kind==='mrock'||kind==='stump'){box(x-w/2,z-d/2,w,h,d,kind==='mrock'?'#7e8a7c':'#6d5638','#4a5648','#8d9a8a');return}if(['house','lab','clinic'].includes(kind)){box(x-w/2,z-d/2,w,h,d,'#b76646','#adad98','#e8d1ac');"""),
    # 5. minimap: water
    ("""mc.fillStyle=Z.ground;mc.fillRect(5,5,62,62);mc.save();""",
     """mc.fillStyle=Z.ground;mc.fillRect(5,5,62,62);for(let x=ox;x<ox+extent;x+=2)for(let z=oz;z<oz+extent;z+=2){const w27=water27C(S.zone,x,z);if(w27){mc.fillStyle=w27.kind==='pond'||w27.kind==='stream'?'#3f7d7a':'#3f8090';mc.fillRect(px(x)-1,pz(z)-1,3,3)}}mc.save();"""),
]

HTML = [
    ("""<script src="data/habitat-d27b.js"></script>
<script src="app/explore-d27b.js"></script>""",
     """<script src="data/habitat-d27b.js"></script>
<script src="data/habitat-d27c.js"></script>
<script src="app/explore-d27b.js"></script>
<script src="app/explore-d27c.js"></script>
<script src="app/motion-d27c.js"></script>"""),
]


def patch(path, edits):
    text = path.read_text(encoding='utf-8')
    for old, new in edits:
        n = text.count(old)
        assert n == 1, (path.name, n, old[:90])
        text = text.replace(old, new)
    path.write_text(text, encoding='utf-8')


INJECT_ANCHOR = "if(!d26Busy&&d26Pending.length&&!document.hidden)d26Next()},900)});"


def inject_scenery():
    """render.js runs inside `(()=>{'use strict'; ... })()`; mesh/gl/buffer are not global,
    so the scenery layer is compiled into that closure instead of loading as its own file."""
    src = (pathlib.Path(__file__).parent / 'scenery.js').read_text(encoding='utf-8')
    p = WEB / 'app/render.js'
    text = p.read_text(encoding='utf-8')
    assert text.count(INJECT_ANCHOR) == 1
    assert 'No.015-D27-C scenery' not in text, 'scenery already injected'
    p.write_text(text.replace(INJECT_ANCHOR, INJECT_ANCHOR + '\n\n' + src), encoding='utf-8')


def delegate_d27b():
    """The D27-B substrate helper now lives in explore-d27c.js (water, deadwood, rock pools)."""
    p = WEB / 'app/explore-d27b.js'
    text = p.read_text(encoding='utf-8')
    if 'return habitatAt27C(zone,x,z)' in text:
        return
    i = text.index('function habitatAt27(zone,x,z){')
    j = text.index('\nconst placement27={}', i)
    text = text[:i] + ('/* D27-C: the substrate model (water, deadwood, rock pools, deep forest) lives in explore-d27c.js. */\n'
                       'function habitatAt27(zone,x,z){return habitatAt27C(zone,x,z)}') + text[j:]
    p.write_text(text, encoding='utf-8')


def main():
    patch(WEB / 'app/render.js', RENDER)
    inject_scenery()
    patch(WEB / 'app/main.js', MAIN)
    patch(WEB / 'index.html', HTML)
    delegate_d27b()
    # development: identical render/index, but its own main.js (release flag + Asia zones) gets the
    # same edits; the edition files (main/curriculum/wild) are never overwritten from japan.
    dev = REL / 'development' / 'web'
    if 'MAIN_DEV_DONE' not in globals():
        patch(dev / 'app/main.js', MAIN)
    for name in ['app/render.js', 'index.html']:
        (dev / name).write_text((WEB / name).read_text(encoding='utf-8'), encoding='utf-8')
    ios = REL / 'japan' / 'ios' / 'DokuDoc' / 'Web'
    for p in sorted(WEB.rglob('*')):
        if p.is_file():
            q = ios / p.relative_to(WEB)
            q.parent.mkdir(parents=True, exist_ok=True)
            q.write_bytes(p.read_bytes())
    print('patched; index.html', (WEB / 'index.html').stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
