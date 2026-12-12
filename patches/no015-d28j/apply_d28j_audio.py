#!/usr/bin/env python3
"""No.015-D28-J patch: recorded nature beds in the three editions' AudioH.

Adds, after the synthetic bed generator:
  * a lazy loader for data/recorded28j.js (birds / Okinawa cicadas+insects /
    wind in palm leaves / rain / underwater),
  * per-zone layer mixes with short stereo-width delay and 0.8 s fades,
  * a decoded-buffer LRU (4 loops / 6 MB) and a per-layer error path,
  * the synthetic bed drops to a base layer while recordings play.

It also un-gates the D28-I water recordings now that they ship in the repo
(recorded28i.js is bundled; the old installer flag stays as a kill switch).

    python3 patches/no015-d28j/apply_d28j_audio.py [release_dir]
"""
import pathlib
import sys

REL = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d27-c')
EDITIONS = ['japan/web', 'development/web', 'japan/ios/DokuDoc/Web']

BED_BLOCK = r"""/* D28-J: recorded nature beds. One mono loop per layer, short stereo width delay,
   per-zone mix, lazy payload (data/recorded28j.js). Recordings are public-domain /
   CC0 field recordings; the synthetic bed stays underneath so a missing payload
   never silences the world. No network, no microphone. */
const bedZones={
 forest:[['birds',.55],['cicada',.34],['wind-leaves',.30]],
 mainland:[['birds',.60],['wind-leaves',.28]],
 asia_east:[['birds',.55],['cicada',.30],['wind-leaves',.26]],
 asia_southeast:[['birds',.50],['cicada',.36],['wind-leaves',.28]],
 amazon:[['rain',.48],['birds',.42],['cicada',.24]],
 australia:[['birds',.48],['wind-leaves',.34]],
 beach:[['wind-leaves',.20]],
 asia_coast:[['wind-leaves',.18]],
 sea:[['underwater',.55]],
 reef:[['underwater',.60]]
};
const BED_GAIN=2.2,BED_LOOPS=4,BED_BYTES=6000000,BED_PAYLOAD=3600000;
let bedScript='idle',bedError=null,bedBytes=0;
const bedCache=new Map(),bedLayers=new Map(),bedPending=new Set();
function ensureRecordedJ(){
 if(window.DokuRecordedJ||bedScript!=='idle')return;
 if(typeof document==='undefined'||typeof document.createElement!=='function'){bedScript='unavailable';return}
 bedScript='loading';
 try{const s=document.createElement('script');s.src='data/recorded28j.js';s.onload=()=>{bedScript=window.DokuRecordedJ?'ready':'failed'};s.onerror=()=>{bedScript='failed'};document.head.append(s)}catch{bedScript='failed'}
}
function bedEvict(keep){
 if(!bedCache.size)return;
 const live=new Set([...bedLayers.keys(),keep]);
 while(bedCache.size>BED_LOOPS||bedBytes>BED_BYTES){
  const victim=[...bedCache.keys()].find(k=>!live.has(k));
  if(!victim)break;
  const old=bedCache.get(victim);bedCache.delete(victim);bedBytes-=old.bytes;
 }
}
function stopBed(key){
 const l=bedLayers.get(key);if(!l)return;
 bedLayers.delete(key);
 try{l.gain.gain.setTargetAtTime(0,ctx.currentTime,.12)}catch{}
 try{l.src.stop(ctx.currentTime+.4)}catch{}
 try{l.src.disconnect();l.gain.disconnect();for(const n of l.tail||[])try{n.disconnect()}catch{}}catch{}
}
function stopBeds(){for(const key of [...bedLayers.keys()])stopBed(key)}
function startBed(key,buffer,w){
 try{
  const src=ctx.createBufferSource(),gain=ctx.createGain();
  src.buffer=buffer;src.loop=true;gain.gain.setValueAtTime(0,ctx.currentTime);src.connect(gain);
  const tail=[];
  if(typeof ctx.createStereoPanner==='function'&&typeof ctx.createDelay==='function'){
   const late=ctx.createDelay(.08);late.delayTime.value=.011;
   const gl=ctx.createGain(),gr=ctx.createGain(),pl=ctx.createStereoPanner(),pr=ctx.createStereoPanner();
   gl.gain.value=.60;gr.gain.value=.60;pl.pan.value=-.42;pr.pan.value=.42;
   gain.connect(gl);gl.connect(pl);pl.connect(ctx.destination);
   gain.connect(late);late.connect(gr);gr.connect(pr);pr.connect(ctx.destination);
   tail.push(late,gl,gr,pl,pr);
  }else gain.connect(ctx.destination);
  src.start(0,Math.random()*Math.max(0,buffer.duration-.5));
  gain.gain.linearRampToValueAtTime(Math.min(1,volume()*w*BED_GAIN),ctx.currentTime+.8);
  bedLayers.set(key,{src,gain,w,tail});
 }catch(e){bedError=String(e)}
}
function loadBed(key,payload,w){
 if(bedPending.has(key))return;
 const hit=bedCache.get(key);
 if(hit&&hit.payload===payload){bedCache.delete(key);bedCache.set(key,hit);startBed(key,hit.buffer,w);return}
 if(typeof payload!=='string'||payload.length>BED_PAYLOAD||typeof ctx.decodeAudioData!=='function'){bedError='recording payload';return}
 bedPending.add(key);
 const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0));
 Promise.resolve().then(()=>ctx.decodeAudioData(bytes.buffer)).then(buffer=>{
  bedPending.delete(key);
  if(!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>20||buffer.numberOfChannels!==1||buffer.length*4>3000000)throw Error('recording format or budget');
  const b=buffer.length*4;bedCache.set(key,{payload,buffer,bytes:b});bedBytes+=b;bedEvict(key);
  if(paused||document.hidden||!S.ambientF||ctx.state!=='running'||!(bedZones[S.zone]||[]).some(([k])=>k===key))return;
  const live=bedLayers.get(key);if(live){live.gain.gain.setTargetAtTime(Math.min(1,volume()*w*BED_GAIN),ctx.currentTime,.2);return}
  startBed(key,buffer,w);
 }).catch(e=>{bedPending.delete(key);bedError=String(e)});
}
function updateBeds(){
 if(!S.ambientF||volume()===0||!ctx||ctx.state!=='running'||paused||document.hidden){stopBeds();return}
 const want=bedZones[S.zone]||[];
 if(!want.length){stopBeds();return}
 ensureRecordedJ();
 const data=window.DokuRecordedJ;
 if(!data){stopBeds();return}
 const live=want.filter(([k])=>!!data[k]);
 for(const key of [...bedLayers.keys()])if(!live.some(([k])=>k===key))stopBed(key);
 for(const [key,w] of live){
  const payload=data[key];
  const live=bedLayers.get(key);
  if(live){live.gain.gain.setTargetAtTime(Math.min(1,volume()*w*BED_GAIN),ctx.currentTime,.2);continue}
  const hit=bedCache.get(key);
  if(hit&&hit.payload===payload)startBed(key,hit.buffer,w);
  else loadBed(key,payload,w);
 }
}
function bedActive(){return !!(window.DokuRecordedJ&&(bedZones[S.zone]||[]).length&&bedLayers.size)}
function bedGain(){return bedActive()?.16:.4}
"""


def patch(path):
    s = path.read_text(encoding='utf-8')
    if 'D28-J: recorded nature beds' in s:
        print('already patched', path)
        return
    anchor = ' function stopAmbient(){'
    assert s.count(anchor) == 1, (path, s.count(anchor))
    s = s.replace(anchor, BED_BLOCK + anchor)

    # tick: drive the beds and let the synthetic bed sit underneath them
    old_tick = '  updateMusic();updateWater();\n'
    assert s.count(old_tick) == 1
    s = s.replace(old_tick, '  updateMusic();updateWater();updateBeds();\n')

    old_set = 'if(k===key&&ambient){bus.gain.setTargetAtTime(volume()*.4,ctx.currentTime,.06);return}'
    assert s.count(old_set) == 1
    s = s.replace(old_set, 'if(k===key&&ambient){bus.gain.setTargetAtTime(volume()*bedGain(),ctx.currentTime,.06);return}')
    old_ramp = 'bus.gain.setValueAtTime(0,ctx.currentTime);bus.gain.linearRampToValueAtTime(volume()*.4,ctx.currentTime+.25)'
    assert s.count(old_ramp) == 1
    s = s.replace(old_ramp, 'bus.gain.setValueAtTime(0,ctx.currentTime);bus.gain.linearRampToValueAtTime(volume()*bedGain(),ctx.currentTime+.25)')

    # halt must drop the recorded layers too
    old_halt = 'function halt(){epoch++;pending=false;stopAmbient();stopFX();stopMusic();stopWater();lastPos=null;travel=0}'
    assert s.count(old_halt) == 1
    s = s.replace(old_halt, 'function halt(){epoch++;pending=false;stopAmbient();stopFX();stopMusic();stopWater();stopBeds();lastPos=null;travel=0}')

    # the water recordings now ship with the app; the D28-I installer flag stays as a kill switch
    old_gate = "if(window.DokuRecordedI||!window.DokuRecordedIEnabled||recordedLoadState!=='idle')return;"
    assert s.count(old_gate) == 1
    s = s.replace(old_gate, "if(window.DokuRecordedI||window.DokuRecordedIEnabled===false||recordedLoadState!=='idle')return;")

    # status for tests and the TestFlight diagnostics screen
    old_status = "spatialWater:!!water?.pan,channels:ambient?.buffer?.numberOfChannels||0})};"
    assert s.count(old_status) == 1
    s = s.replace(old_status,
                  "spatialWater:!!water?.pan,channels:ambient?.buffer?.numberOfChannels||0,"
                  "recordedBeds:{loaded:!!window.DokuRecordedJ,state:bedScript,playing:[...bedLayers.keys()],"
                  "cache:[...bedCache.keys()],bytes:bedBytes,pending:[...bedPending],error:bedError},"
                  "bedMix:(bedZones[S.zone]||[]).map(([k,w])=>k+':'+w).join(',')})};")

    # settings: say what the ambience now contains
    s = s.replace("環境音（自然音・合成音）", "環境音（自然録音＋合成音）")
    path.write_text(s, encoding='utf-8')
    print('patched', path)


for ed in EDITIONS:
    patch(REL / ed / 'app' / 'main.js')
