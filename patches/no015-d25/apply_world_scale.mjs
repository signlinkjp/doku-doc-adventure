import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
function patch(s){
 const changes=[];
 function rep(a,b,n=1){let count=s.split(a).length-1;if(count!==n)throw Error("anchor "+a.slice(0,90)+" expected "+n+" got "+count);s=s.split(a).join(b);changes.push(count);}
 rep("const FIELD014B=100;",`const FIELD014B=100; // legacy base field
const FIELD_D25=Object.freeze({forest:160,sea:160,town:160,beach:160,mainland:240,asia_east:320,asia_southeast:320,asia_coast:320,museum:12});
const fieldSizeD25=z=>FIELD_D25[z]??FIELD014B;
const humanScaleD25=z=>z==='museum'?1:.65;
window.worldScaleD25=()=>({zone:S.zone,extent:fieldSizeD25(S.zone),humanScale:humanScaleD25(S.zone),fictional:true});`);
 rep("for(let x=18;x<96;x+=11)for(let z=18;z<96;z+=11)","for(let x=18;x<fieldSizeD25('sea')-4;x+=11)for(let z=18;z<fieldSizeD25('sea')-4;z+=11)");
 rep("FIELD014B-.45),nz=clamp(z+vz*dt,.45,FIELD014B-.45)","fieldSizeD25(S.zone)-.45),nz=clamp(z+vz*dt,.45,fieldSizeD25(S.zone)-.45)");
 rep("const clamp=v=>Math.max(.45,Math.min(FIELD014B-.45,v));","const clamp=(v,zone)=>Math.max(.45,Math.min(fieldSizeD25(zone)-.45,v));");
 rep("for(let gx=16;gx<96;gx+=8)for(let gz=16;gz<96;gz+=8)","for(let gx=16;gx<fieldSizeD25(zone)-4;gx+=8)for(let gz=16;gz<fieldSizeD25(zone)-4;gz+=8)");
 rep("const bound=zone==='museum'?11.55:FIELD014B-.45;const nx=Math.min(bound,clamp(x+dx/n*3.7*dt)),nz=Math.min(bound,clamp(z+dz/n*3.7*dt));","const bound=fieldSizeD25(zone)-.45;const nx=Math.min(bound,clamp(x+dx/n*3.7*dt,zone)),nz=Math.min(bound,clamp(z+dz/n*3.7*dt,zone));");
 rep("S.zone==='museum'?11.55:FIELD014B-.45","fieldSizeD25(S.zone)-.45",2);
 rep("S.zone==='museum'?12:FIELD014B","fieldSizeD25(S.zone)",2);
 rep("FIELD014B-extent","fieldSizeD25(S.zone)-extent",2);
 rep("extent=S.zone==='museum'?12:24","extent=S.zone==='museum'?12:36");
 rep("Land.visible(S.zone,S.x,S.z,27)","Land.visible(S.zone,S.x,S.z,42)");
 rep("scale=Math.min(cw/25,ch/14.5)","scale=Math.min(cw/34,ch/19)");
 rep("let x=S.x,z=S.z;circle(x,.02,z,.42","let x=S.x,z=S.z;const [px,py]=proj(x,0,z),hs=humanScaleD25(S.zone);ctx.save();ctx.translate(px,py);ctx.scale(hs,hs);ctx.translate(-px,-py);circle(x,.02,z,.42");
 rep("emoji(x,1.58,z,'▼',.6)}}});","emoji(x,1.58,z,'▼',.6)}ctx.restore()}});");
 rep("let previewQueue11=null,creatureSurface015D=false;function mesh(m,x,y,z,w,h,d,c,R=unit){","let humanTransformD25=null;let previewQueue11=null,creatureSurface015D=false;function mesh(m,x,y,z,w,h,d,c,R=unit){if(humanTransformD25){const [ax,ay,az,k]=humanTransformD25;x=ax+(x-ax)*k;y=ay+(y-ay)*k;z=az+(z-az)*k;w*=k;h*=k;d*=k;}");
 rep("boots=false,suit=false}){let step=walking","boots=false,suit=false,fieldScale=1}){const prior=humanTransformD25;humanTransformD25=fieldScale===1?null:[x,y,z,fieldScale];try{let step=walking");
 rep("\n}\nfunction doctorModel(t,x,z,y=0,heading=0){human(t,{x,y,z,heading,doctor:true,skin:'#e0ad83'})}","\n}finally{humanTransformD25=prior}}\nfunction doctorModel(t,x,z,y=0,heading=0,fieldScale=1){human(t,{x,y,z,heading,doctor:true,skin:'#e0ad83',fieldScale})}");
 rep("boots:S.equipped.boots,suit:S.equipped.suit})}","boots:S.equipped.boots,suit:S.equipped.suit,fieldScale:humanScaleD25(S.zone)})}");
 rep("Math.min(4,gx+1)","Math.min(Math.ceil(fieldSizeD25(zone)/20)-1,gx+1)");
 rep("Math.min(4,gz+1)","Math.min(Math.ceil(fieldSizeD25(zone)/20)-1,gz+1)");
 rep("Math.min(19,ix+1)","Math.min(Math.ceil(fieldSizeD25(zone)/5)-1,ix+1)");
 rep("Math.min(19,iz+1)","Math.min(Math.ceil(fieldSizeD25(zone)/5)-1,iz+1)");
 rep("Math.min(32,Math.floor(S.x/3)+4)","Math.min(Math.floor((fieldSizeD25(zone)-2.2)/3),Math.floor(S.x/3)+4)");
 rep("Math.min(32,Math.floor(S.z/3)+4)","Math.min(Math.floor((fieldSizeD25(zone)-2.2)/3),Math.floor(S.z/3)+4)");
 rep("Math.min(12,gx+radius)","Math.min(Math.ceil(fieldSizeD25(zone)/8)-1,gx+radius)");
 rep("Math.min(12,gz+radius)","Math.min(Math.ceil(fieldSizeD25(zone)/8)-1,gz+radius)");
 rep("wx>99.5||wz>99.5","wx>fieldSizeD25(zone)-.5||wz>fieldSizeD25(zone)-.5");
 rep("let target=[x,y+.83,z],desired=[x+Math.sin(angle)*5.9,y+(sea?3:2.8),z+Math.cos(angle)*5.9]","let museum=zone==='museum',k=humanScaleD25(zone),radius=museum?5.9:8.4;let target=[x,y+.83*k,z],desired=[x+Math.sin(angle)*radius,y+(museum?2.8:sea?4.2:4.5),z+Math.cos(angle)*radius]");
 rep("Land.visible(zone,x,z,8)","Land.visible(zone,x,z,12)");
 rep("vp=camera(eye,[S.x,y+.83,S.z],w/h)","vp=camera(eye,[S.x,y+.83*humanScaleD25(zone),S.z],w/h)");
 rep("shadowAt013(5.85,6.55,.6,.42,zone);doctorModel(t,5.85,6.55,0,.4);shadowAt013(S.x,S.z,.65,.45,zone)","shadowAt013(5.85,6.55,.6*humanScaleD25(zone),.42*humanScaleD25(zone),zone);doctorModel(t,5.85,6.55,0,.4,humanScaleD25(zone));shadowAt013(S.x,S.z,.65*humanScaleD25(zone),.45*humanScaleD25(zone),zone)");
 // Keep the established reef size and avoid the expanded sea obstacles affecting it.
 rep("if(Math.hypot(x-S.x,z-S.z)>17)continue;mesh(A006['cliff-corner-rock']","if(x>=fieldSizeD25(zone)||z>=fieldSizeD25(zone)||Math.hypot(x-S.x,z-S.z)>17)continue;mesh(A006['cliff-corner-rock']");
 // Retain fixed spawn and educational anchors, but expose broad fields without expanding draw radius.
 return {s,changes:changes.reduce((a,b)=>a+b,0)};
}
const base=path.resolve(process.argv[2]||'releases/no015-d23-d');
const dest=path.resolve(process.argv[3]||'releases/no015-d25-world-scale');
if(fs.existsSync(dest)||dest.startsWith(base+path.sep)||base===dest)throw Error('Use a fresh destination outside source');
const files=["development/web/index.html","japan/web/index.html","japan/ios/DokuDoc/Web/index.html"];
const manifest=JSON.parse(fs.readFileSync(path.join(base,'MANIFEST.json'),'utf8'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
for(const [name,h] of Object.entries(manifest)){if(hash(fs.readFileSync(path.join(base,name)))!==h)throw Error('Base checksum mismatch '+name);}
const outputs=files.map(name=>patch(fs.readFileSync(path.join(base,name),'utf8')));
if(outputs[1].s!==outputs[2].s)throw Error('Japan Web/iOS mismatch');
for(const {s} of outputs){for(const m of s.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)){const result=spawnSync(process.execPath,['--check'],{input:m[1],maxBuffer:4*1024*1024});if(result.status!==0)throw Error(String(result.stderr||result.error));}}
fs.cpSync(base,dest,{recursive:true,errorOnExist:true,force:false});
files.forEach((name,i)=>{fs.writeFileSync(path.join(dest,name),outputs[i].s);manifest[name]=hash(Buffer.from(outputs[i].s));});
const note='D25 world scale candidate. Prior D23/D24 QA and fixed checksum gates are historical, not D25 evidence. New device/regression checks required before distribution.\\n';
fs.writeFileSync(path.join(dest,'README-D25.md'),note);manifest['README-D25.md']=hash(Buffer.from(note));
fs.writeFileSync(path.join(dest,'MANIFEST.json'),JSON.stringify(manifest,null,2)+'\\n');
console.log(JSON.stringify(files.map((file,i)=>({file,changes:outputs[i].changes,sha256:manifest[file]})),null,2));
