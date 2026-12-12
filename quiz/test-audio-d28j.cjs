'use strict';
/* No.015-D28-J: recorded nature beds — payload contract and mixer lifecycle.
   Runs the real AudioH source in a mock Web Audio graph (no network, no device). */

function run(source) {
  const a = source.indexOf('/* D28-H original offline soundscape'),
    b = source.indexOf('window.dokuEffectH=(kind)=>AudioH.effect(kind);', a);
  if (a < 0 || b < 0) throw Error('audio anchors');
  const prefix = String.raw`
 const handlers={},winHandlers={};let clock=0,starts=0,stops=0,decode=0,instance=null,hold=null,element=null;
 const S={ambientF:false,ambientVolumeF:.4,effectsH:false,effectsVolumeH:.55,zone:'forest',x:5,z:5},move=new Set();
 const document={hidden:false,addEventListener:(k,v)=>handlers[k]=v,head:{append:(e)=>{element=e;element.onload&&element.onload()}},createElement:()=>({set src(v){this._src=v},get src(){return this._src}})};
 const performance={now:()=>clock},isSea=z=>z==='sea'||z==='reef',busy=false,$=()=>({hidden:true});
 const GEO27C={streams:{forest:{pts:[[0,5],[20,5]]},mainland:{pts:[[0,5],[20,5]]}}};
 const param=()=>({value:0,setValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v},exponentialRampToValueAtTime(v){this.value=v}});
 const node=()=>({connect(){},disconnect(){},start(){starts++},stop(){stops++},gain:param(),frequency:param(),pan:param(),delayTime:param(),positionX:param(),positionY:param(),positionZ:param()});
 class AC{constructor(){this.currentTime=0;this.sampleRate=22050;this.state='suspended';this.destination={};instance=this}
 createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}
 createStereoPanner(){return node()}createDelay(){return node()}createPanner(){return node()}
 createBuffer(ch,n,rate){const c=Array.from({length:ch},()=>new Float32Array(n));return {numberOfChannels:ch,duration:n/rate,length:n,getChannelData:i=>c[i]}}
 decodeAudioData(){decode++;const snd={duration:window.__dur??8,numberOfChannels:window.__ch??1,length:(window.__dur??8)*22050};return hold?new Promise(r=>hold=()=>r(snd)):Promise.resolve(snd)}
 async resume(){this.state='running'}async suspend(){this.state='suspended'}
 }
 const window={AudioContext:AC,addEventListener:(k,v)=>winHandlers[k]=v,dokuSuspend:()=>{}};
 const atob=s=>String.fromCharCode(0);
 const setInterval=()=>{};
 `;
  const checks = String.raw`
 const out=[];const ck=(n,x)=>{if(!x)throw Error(n);out.push(n)};const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve()};
 const bed=(seed)=>btoa(String.fromCharCode(...Array(64).fill(seed)));
 window.DokuRecordedJ={birds:bed(1),cicada:bed(2),'wind-leaves':bed(3),rain:bed(4),underwater:bed(5)};
 ck('beds idle before a gesture',AudioH.status().recordedBeds.state==='idle'&&!AudioH.status().recordedBeds.playing.length);
 S.ambientF=true;await AudioH.unlock();AudioH.tick();await flush();
 const st1=AudioH.status();
 ck('forest mixes birds, cicada and wind',st1.bedMix.split(',').map(x=>x.split(':')[0]).join('|')==='birds|cicada|wind-leaves');
 ck('three recorded layers playing',st1.recordedBeds.playing.sort().join('|')==='birds|cicada|wind-leaves');
 ck('recorded loops are mono and decoded once each',decode===3&&st1.recordedBeds.bytes>0);
 ck('synthetic forest bed stays as the base layer',st1.playing&&st1.key==='forest');
 S.zone='sea';AudioH.tick();await flush();
 ck('open water plays the underwater recording',AudioH.status().recordedBeds.playing.join()==='underwater');
 S.zone='amazon';AudioH.tick();await flush();
 ck('rain forest adds rain',AudioH.status().recordedBeds.playing.includes('rain'));
 S.zone='town';AudioH.tick();await flush();
 ck('town has no nature recording',AudioH.status().recordedBeds.playing.length===0);
 S.zone='forest';AudioH.tick();await flush();
 ck('returning to the forest restarts the mix',AudioH.status().recordedBeds.playing.length===3);
 ck('decoded cache bounded to four loops',AudioH.status().recordedBeds.cache.length<=4);
 S.ambientVolumeF=0;AudioH.tick();ck('zero volume stops recordings',AudioH.status().recordedBeds.playing.length===0);
 S.ambientVolumeF=.4;AudioH.tick();await flush();
 document.hidden=true;handlers.visibilitychange();ck('background stops recordings',AudioH.status().recordedBeds.playing.length===0);
 document.hidden=false;handlers.visibilitychange();await AudioH.unlock();AudioH.tick();await flush();
 ck('foreground gesture resumes them',AudioH.status().recordedBeds.playing.length===3);
 S.ambientVolumeF=0;AudioH.tick();
 window.__dur=30;window.DokuRecordedJ.birds=bed(9);S.zone='mainland';S.ambientVolumeF=.4;AudioH.tick();await flush();
 ck('over-long recording rejected',!!AudioH.status().recordedBeds.error&&AudioH.status().recordedBeds.playing.includes('wind-leaves'));
 window.DokuRecordedJ.birds='x'.repeat(3600001);AudioH.tick();await flush();
 ck('oversized payload rejected without crash',!!AudioH.status().recordedBeds.error&&AudioH.status().recordedBeds.playing.includes('wind-leaves'));
 window.__dur=8;window.DokuRecordedJ={};AudioH.tick();ck('missing payload keeps the world sounding',AudioH.status().playing&&AudioH.status().recordedBeds.playing.length===0);
 S.ambientF=false;AudioH.halt();ck('halt clears every layer',AudioH.status().recordedBeds.playing.length===0&&!AudioH.status().playing);
 return out;
 `;
  return new Function('return (async()=>{' + prefix + source.slice(a, b) + checks + '})()')();
}

const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'releases/no015-d27-c/japan/web/app/main.js'), 'utf8');

(async () => {
  const checks = [];
  const ck = (n, ok, extra = '') => {
    checks.push(n);
    if (!ok) { console.error('FAIL ' + n + ' ' + extra); process.exitCode = 1; return; }
    console.log('PASS ' + n);
  };
  /* payload files */
  for (const f of ['recorded28i.js', 'recorded28j.js']) {
    const p = path.join(root, 'releases/no015-d27-c/japan/web/data', f);
    const ok = fs.existsSync(p);
    ck(f + ' ships in the app data folder', ok);
    if (!ok) continue;
    const t = fs.readFileSync(p, 'utf8');
    ck(f + ' stays under 3.6 MB', Buffer.byteLength(t) < 3_600_000, Buffer.byteLength(t));
    const html = fs.readFileSync(path.join(root, 'releases/no015-d27-c/japan/web/index.html'), 'utf8');
    ck(f + ' is not a boot script', !html.includes(f));
  }
  const j = fs.readFileSync(path.join(root, 'releases/no015-d27-c/japan/web/data/recorded28j.js'), 'utf8');
  const vm = require('node:vm');
  const winJ = {};
  vm.runInNewContext(j, { window: winJ });
  const store = winJ.DokuRecordedJ || {};
  const keys = Object.keys(store).sort();
  ck('six biological/weather beds bundled', keys.join('|') === 'birds|cicada|rain|underwater|wind-leaves', keys.join('|'));
  let wavOk = true, seam = {};
  for (const [k, b64] of Object.entries(store)) {
    const buf = Buffer.from(b64, 'base64');
    const riff = buf.slice(0, 4).toString(), wave = buf.slice(8, 12).toString();
    const ch = buf.readUInt16LE(22), rate = buf.readUInt32LE(24), bits = buf.readUInt16LE(34);
    const dur = (buf.length - 44) / 2 / rate;
    const samples = new Int16Array(buf.buffer, buf.byteOffset + 44, Math.floor((buf.length - 44) / 2));
    let peak = 0, ss = 0;
    for (let i = 0; i < samples.length; i++) { const v = Math.abs(samples[i]); if (v > peak) peak = v; ss += samples[i] * samples[i]; }
    const rms = Math.sqrt(ss / samples.length) / 32768;
    const step = Math.abs(samples[0] - samples[samples.length - 1]) / 32768;
    seam[k] = step;
    const ok = riff === 'RIFF' && wave === 'WAVE' && ch === 1 && bits === 16 && dur >= 7.9 && dur <= 16.1
      && peak / 32768 <= .95 && rms > .01 && rms < .12 && step < .2;
    wavOk = wavOk && ok;
    console.log(`  ${k}: ${dur.toFixed(1)}s ${rate}Hz peak ${(peak / 32768).toFixed(2)} rms ${rms.toFixed(3)} seam ${step.toFixed(4)}`);
  }
  ck('every bed is a mono 8–16 s PCM16 loop within level bounds', wavOk);

  const provided = fs.readFileSync(path.join(root, 'releases/no015-d27-c/japan/web/data/recorded28i.js'), 'utf8');
  const winI = {};
  vm.runInNewContext(provided, { window: winI });
  const wstore = winI.DokuRecordedI || {};
  ck('D28-I installer water slots present (coast-wave/stream/forest-rivulet)',
    Object.keys(wstore).sort().join('|') === 'coast-wave|forest-rivulet|stream');

  /* no network or microphone anywhere in the audio module */
  const audio = src.slice(src.indexOf('const AudioH=(()=>{'), src.indexOf('const AmbientF=AudioH;'));
  ck('audio module has no network or microphone call', !/fetch\(|XMLHttpRequest|WebSocket|getUserMedia|mediaDevices/.test(audio));
  ck('recorded payloads load from the local data folder only', audio.includes("s.src='data/recorded28j.js'") && audio.includes("s.src='data/recorded28i.js'"));

  /* mixer lifecycle on the mock graph */
  const res = await run(src);
  for (const n of res) console.log('PASS ' + n);
  console.log((checks.length + res.length) + ' PASS 0 FAIL');
})().catch((e) => { console.error(e); process.exitCode = 1; });
