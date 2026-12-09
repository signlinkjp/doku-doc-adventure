#!/usr/bin/env python3
"""D23-A: deterministic patch for D22-I-C HTML. No external dependencies."""
import argparse, hashlib, pathlib, re

def apply(s):
    if 'function scenicProfileD23(' in s: raise ValueError('already patched')
    if 'function drawIslandTreeI(' not in s or 'islandVariantIB' not in s: raise ValueError('requires D22-I-C')
    def replace(old,new):
        nonlocal s
        if s.count(old)!=1: raise ValueError('unexpected anchor: '+old[:90])
        s=s.replace(old,new,1)
    code='''// D23-A: zone-specific atmosphere and batched coast detail; rendering only.
const scenicProfilesD23={
 forest:['#729dad','#dce4c9','#adc5b1',6,28],
 mainland:['#83acc5','#e5e9d5','#c7d5c3',8,33],
 beach:['#469fcf','#e5f4ec','#c1e2e3',11,42],
 town:['#83b3cf','#edf0de','#ced9c9',10,36],
 museum:['#aabdc3','#e5e0ce','#e1ded0',20,55],
 asia_east:['#83acc5','#e5e9d5','#c7d5c3',8,33],
 asia_southeast:['#729dad','#dce4c9','#adc5b1',6,28],
 asia_coast:['#469fcf','#e5f4ec','#c1e2e3',11,42]};
function scenicProfileD23(zone,depth){if(isSea(zone))return depth>1.6?['#437f99','#20566a','#39788c',4,17]:depth>.25?['#8ad3d6','#377f9c','#74b4c3',5,22]:['#75bdd9','#cae9df','#a5d5df',7,29];return scenicProfilesD23[zone]||null;}
let coastMeshD23=null,coastDrawD23=0,museumDrawD23=0;
function coastalDetailD23(zone,t){coastDrawD23=0;if(!gl||S.quality==='low'||!['beach','asia_coast'].includes(zone)||S.z>16||S.x>19)return;
 if(!coastMeshD23){let v=[];for(let i=0;i<48;i++){let x=i*.25,x1=x+.25,z=2.07+.065*Math.sin(x*1.8)+.04*Math.sin(x*4.7),z1=2.07+.065*Math.sin(x1*1.8)+.04*Math.sin(x1*4.7),w=.025+.035*rnd013(i+23);for(const p of [[x,.05,z],[x,.05,z+w],[x1,.05,z1+w],[x,.05,z],[x1,.05,z1+w],[x1,.05,z1]])v.push(...p,0,1,0)}coastMeshD23=buffer(v);coastMeshD23.layer=2;}
 for(let i=0;i<2;i++){mesh(coastMeshD23,0,0,-i*.22+.05*Math.sin(t*.0008+i),1,1,1,i?'#b4ddd2':'#e0f1e4');coastDrawD23++;}}
function museumDetailD23(zone){museumDrawD23=0;if(!gl||S.quality==='low'||zone!=='museum')return;for(let i=0;i<4;i++){let x=1.5+i*3;box(x,1.85,.15,2.1,.8,.045,'#3f6664');box(x,1.39,.19,2.14,.045,.05,'#b5a37a');museumDrawD23+=2;}for(let z of [3,6,9]){box(.16,1.75,z,.045,.85,1.6,'#416865');museumDrawD23++;}}
window.scenicStatusD23=()=>({zone:S.zone,profile:scenicProfileD23(S.zone,isSea(S.zone)?Ocean.status().depth:0),coastDraws:coastDrawD23,museumDraws:museumDrawD23});
'''
    replace('let prevRender=-1000;function render(t)',code+'\nlet prevRender=-1000;function render(t)')
    replace('let bg=`linear-gradient(180deg,${top},${bottom})`;', '''if(q!=='low'){const p=scenicProfileD23(zone,sea?Ocean.status().depth:0);if(p){[top,bottom]=p;fogRGB=rgb(p[2]);fogNear=p[3];fogFar=p[4];}}let bg=`linear-gradient(180deg,${top},${bottom})`;''')
    replace('scenery9(zone,t);fieldDetailD20(zone,t);','scenery9(zone,t);coastalDetailD23(zone,t);museumDetailD23(zone);fieldDetailD20(zone,t);')
    return s
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source',type=pathlib.Path);p.add_argument('output',type=pathlib.Path);a=p.parse_args();s=a.source.read_text();out=apply(s);a.output.write_text(out);print(a.output,hashlib.sha256(out.encode()).hexdigest())
