'use strict';

async function run(source){
 const a=source.indexOf('/* D28-H original offline soundscape'),b=source.indexOf('window.dokuEffectH=(kind)=>AudioH.effect(kind);',a);
 if(a<0||b<0)throw Error('audio anchors');
 const prefix=String.raw`
 const handlers={},winHandlers={};let clock=0,starts=0,stops=0,alloc=0,instance=null,resumeGate=null;
 const S={ambientF:false,ambientVolumeF:.4,effectsH:true,effectsVolumeH:.55,zone:'forest',x:5,z:5},move=new Set();
 const document={hidden:false,addEventListener:(k,v)=>handlers[k]=v};
 const performance={now:()=>clock},isSea=z=>z==='sea',busy=false,$=()=>({hidden:true});
 const param=()=>({value:0,setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v}});
 const node=()=>({connect(){},disconnect(){},start(){starts++},stop(){stops++},gain:param(),frequency:param()});
 class AC{constructor(){this.currentTime=0;this.sampleRate=22050;this.state='suspended';this.destination={};instance=this}
 createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}
 createBuffer(ch,n,rate){alloc++;const c=Array.from({length:ch},()=>new Float32Array(n));return {numberOfChannels:ch,duration:n/rate,getChannelData:i=>c[i]}}
 async resume(){if(resumeGate)await resumeGate;this.state='running'}async suspend(){this.state='suspended'}
 }
 const window={AudioContext:AC,addEventListener:(k,v)=>winHandlers[k]=v,dokuSuspend:()=>{}};
 const setInterval=()=>{};
 `;
 const checks=String.raw`
 const out=[];const ck=(n,x)=>{if(!x)throw Error(n);out.push(n)};
 ck('no autoplay or context before gesture',AudioH.status().context==='not-created');
 ck('effect does not allocate before unlock',!AudioH.effect('discover')&&alloc===0);
 await AudioH.unlock();ck('effect-only unlock starts no ambience',AudioH.status().context==='running'&&!AudioH.status().playing);
 S.ambientF=true;AudioH.tick();ck('forest stereo bed 12 seconds',AudioH.status().key==='forest'&&AudioH.status().channels===2&&AudioH.status().duration===12);
 for(const z of ['town','beach','sea','mainland']){S.zone=z;AudioH.tick()}
 ck('four zone beds cached, one loop',AudioH.status().cached.length===4&&AudioH.status().playing);
 S.zone='museum';AudioH.tick();ck('museum silent ambience',!AudioH.status().playing);
 S.zone='forest';AudioH.tick();
 S.ambientVolumeF=5;S.effectsVolumeH=-2;ck('volume bounded',AudioH.volume()===1&&AudioH.fxVolume()===0&&!AudioH.effect('correct'));
 S.effectsVolumeH=.5;clock=1000;ck('discovery sound and debounce',AudioH.effect('discover')&&!AudioH.effect('discover'));
 clock=1400;ck('correct sound',AudioH.effect('correct'));clock=1800;ck('wrong sound',AudioH.effect('wrong'));
 S.effectsH=false;AudioH.tick();ck('disable effect drains voices, leaves ambient',AudioH.status().voices===0&&AudioH.status().playing);
 S.effectsH=true;clock=2300;const old=alloc;ck('step effect',AudioH.effect('step'));clock+=200;ck('noise reuse',AudioH.effect('step')&&alloc===old+1&&AudioH.status().noiseBuffers===1);
 for(let i=0;i<30;i++)AudioH.effect('step',3000+i*200);
 ck('simultaneous voices hard capped',AudioH.status().voices<=8);
 S.effectsH=false;AudioH.tick();S.effectsH=true;clock=10000;move.add('up');AudioH.movement(clock);S.x+=.6;AudioH.movement(clock+400);ck('actual displacement triggers step',AudioH.status().voices===1);
 const v=AudioH.status().voices;move.clear();S.x+=1;AudioH.movement(clock+800);ck('no input means no step',AudioH.status().voices===v);
 document.hidden=true;handlers.visibilitychange();ck('background stops audio and voices',!AudioH.status().playing&&AudioH.status().voices===0&&AudioH.status().context==='suspended');
 ck('hidden rejects effects',!AudioH.effect('discover',12000));document.hidden=false;handlers.visibilitychange();ck('foreground waits for gesture',AudioH.status().context==='suspended');
 await AudioH.unlock();ck('gesture resumes ambient',AudioH.status().playing);
 S.ambientF=false;S.effectsH=false;AudioH.halt();ck('all sound off',!AudioH.status().playing&&!AudioH.effect('step',13000));
 return out;
 `;
 return await new Function('return (async()=>{'+prefix+source.slice(a,b)+checks+'})()')();
}

const fs=require('node:fs'),path=require('node:path');run(fs.readFileSync(path.resolve(__dirname,'../releases/no015-d27-c/japan/web/app/main.js'),'utf8')).then(r=>{for(const n of r)console.log('PASS '+n);console.log(r.length+' PASS 0 FAIL')}).catch(e=>{console.error(e);process.exitCode=1});
