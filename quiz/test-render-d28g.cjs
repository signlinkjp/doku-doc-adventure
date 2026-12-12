'use strict';

function run(source){
 const start=source.indexOf('/* No.015-D28-F: the selected'),end=source.indexOf('/* No.015-D27-C: high-detail',start);
 if(start<0||end<0)throw Error('module anchors');
 const prefix=
 'const window={addEventListener(){}},document={hidden:false},S={quality:"high",x:5,z:5,zone:"forest"};'+
 'let bound=null,previewMode=false,busy=false,offscreen=false,blockOcean=false,initCount=0,drawCount=0,bindCount=0,depth=true,blend=false,throwDraw=false;'+
 'const gl=new Proxy({BLEND:1,TEXTURE1:10,deleteBuffer(){},deleteTexture(){},bindTexture(){bindCount++},drawElements(){if(throwDraw)throw Error("draw");drawCount++},depthMask(v){depth=v},enable(v){if(v===1)blend=true},disable(v){if(v===1)blend=false}},{get:(o,k)=>o[k]??(()=>{})});'+
 'const loc={},pp=0,nn=1,uv4Loc=2,tan4Loc=3,stats015B={draws:0,triangles:0,textured:0},rotY=()=>[];'+
 'const scans015D4={},scanData015D4={};'+
 'const fieldSizeD26=()=>160,groundY27C=()=>0,water27C=()=>false,logList27C=()=>[],stoneList27C=()=>[],Land={hit:()=>false,path:()=>false},fieldEntriesD18=()=>[],GEO27C={pools:[{x:15,z:6,r:2}]};'+
 'const rnd013=s=>((Math.sin(s)*10000)%1+1)%1,Ocean={hit:()=>blockOcean,creatureY:()=>.15,obstacles:[]};'+
 'const outside8=()=>offscreen;'+
 'function initScans015D4(keys){for(const k of keys){initCount++;scans015D4[k]={ready:false,groups:[{vb:1,eb:2,count:30},{vb:3,eb:4,count:12}],textures:[1,2,3]}}}';
 const checks=[
 'const results=[];const ck=(n,v)=>{if(!v)throw Error(n);results.push(n)};',
 'for(const s of Object.values(D28F_SPEC))for(const k of s.parts)scanData015D4[K28F(k)]={groups:[{},{}],lods:[1,1],bspan:[1,1,1],rough:1,metal:0};',
 'const clear=()=>{for(const k of Object.keys(scans015D4))delete scans015D4[k];d28fPinned28G.clear();D28F_INITS=0;initCount=0;drawCount=0;bindCount=0;S.quality="high";offscreen=false;blockOcean=false;throwDraw=false;depth=true;blend=false};',
 'const item=(bundle,x=7,z=5,extra={})=>({bundle,x,z,h:1,a:0,near:9,far:22,alpha:1,floor:"land",dist:Math.hypot(x-5,z-5),...extra});',
 'const ready=k=>{D28F_INITS=0;ensureModel28F(k);scans015D4[K28F(k)].ready=true};',
 'ck("no terrestrial urchin",planLand28F("beach").filter(p=>p.bundle==="urchin").every(p=>p.floor==="pool"));',
 'ck("unverified desert scorpion excluded from Japanese forest",!planLand28F("forest").some(p=>p.bundle==="scorpion"));',
 'ck("nearest visible bundle first",d28fBuckets28G([item("azalea",20),item("sago",6)],"town",100)[0][0]==="sago");',
 'offscreen=true;ck("offscreen objects do not initialize GPU",drawBundle28F("azalea",[item("azalea")],0)===0&&initCount===0);offscreen=false;',
 'clear();ck("partial two-part model suppressed",drawBundle28F("pineRoots",[item("pineRoots")],0)===0&&initCount===1);',
 'scans015D4[K28F("pineRoots-a")].ready=true;D28F_INITS=0;ck("one additional part per frame",drawBundle28F("pineRoots",[item("pineRoots")],0)===0&&initCount===2);',
 'scans015D4[K28F("pineRoots-b")].ready=true;D28F_INITS=0;ck("complete two-part model draws together",drawBundle28F("pineRoots",[item("pineRoots")],0)===1&&drawCount===2);',
 'clear();ready("azalea");drawBundle28F("azalea",[item("azalea"),item("azalea",8)],0);ck("two opaque instances bind three textures once",bindCount===3&&drawCount===2);',
 'clear();for(const k of Object.keys(D28F_SPEC).slice(0,10))for(const p of D28F_SPEC[k].parts)ready(p);ck("high cap enforced",d28fLive28G().length<=14);/* D29-C raised the high cap from 9 to 14 for the second CC0 payload */',
 'S.quality="auto";d28fTrim28G(d28fCap());ck("auto cap enforced after high",d28fLive28G().length<=8);/* D29-C: auto cap 5 -> 8 */',
 'S.quality="low";d28fTrim28G(d28fCap());ck("low releases all D28F residency",d28fLive28G().length===0);',
 'clear();S.quality="auto";for(const k of ["azalea","sago","nettle","fernBush","hydrangea","fungusLog","daffodil","shiitake"]){ready(k);d28fPinned28G.add(K28F(k))}D28F_INITS=0;ck("protected full cache blocks new allocation",!ensureModel28F("barracuda")&&d28fLive28G().length===d28fCap());',
 'clear();ready("jellyfish");throwDraw=true;try{drawBundle28F("jellyfish",[item("jellyfish",7,5,{alpha:.82})],0)}catch{}ck("transparent error restores depth and blend state",depth&&!blend);',
 'const fish=item("barracuda",20,20,{floor:"swim",swim:.55,phase:0});const f0=d28fPose28G(fish,"sea",0),f1=d28fPose28G(fish,"sea",1000);ck("swim moves but bounded by anchor",Math.hypot(f0.x-f1.x,f0.z-f1.z)>0&&Math.hypot(f1.x-fish.x,f1.z-fish.z)<=.551&&fish.x===20);',
 'blockOcean=true;ck("obstructed pose falls back to anchor",d28fPose28G(fish,"sea",1000)===fish);blockOcean=false;',
 'ck("stationary scenery unchanged",d28fPose28G(item("azalea"),"forest",500).x===7);',
 'ck("POT rectangular D28F textures eligible for mipmaps",d28fMipEligible28G("d28f-azalea",512,256));',
 'ck("NPOT textures remain on WebGL1 safe path",!d28fMipEligible28G("d28f-azalea",300,256)&&!d28fMipEligible28G("d28f-azalea",0,512));',
 'ck("existing non D28F textures unchanged",!d28fMipEligible28G("wild-star",512,512));',
 'clear();ready("azalea");scanData015D4[K28F("azalea")].alphaMode="BLEND";drawBundle28F("azalea",[item("azalea")],0);ck("leaf blend draw restores GL state",depth&&!blend&&drawCount===1);',
 'clear();ready("azalea");throwDraw=true;try{drawBundle28F("azalea",[item("azalea")],0)}catch{}ck("leaf blend exception restores GL state",depth&&!blend);',
 'return results;'].join('\n');
 return new Function(prefix+'\n'+source.slice(start,end)+'\n'+checks)();
}

const fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.resolve(__dirname,'../releases/no015-d27-c/japan/web/app/render.js'),'utf8');
const results=run(source);for(const n of results)console.log('PASS '+n);console.log(results.length+' PASS 0 FAIL');
