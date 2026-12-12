
function runI(src){
 const a=src.indexOf(" /* D28-I: original regional music"),b=src.indexOf("\n function make(k){",a);
 if(a<0||b<0)throw Error("missing I");
 const prefix="const S={zone:'forest',x:0,z:0,musicVolumeI:.3,musicI:true},window={},isSea=z=>z==='sea',GEO27C={streams:{forest:{pts:[[0,5],[20,5]]}}};const ctx={createBuffer:(c,n,r)=>{const a=new Float32Array(n);return {getChannelData:()=>a,duration:n/r}}};";
 const checks="const r=[];const ck=(n,v)=>{if(!v)throw Error(n);r.push(n)};ck('six regional themes',Object.keys(musicThemes).length===6);ck('museum and sea themes',theme('museum')==='museum'&&theme('sea')==='sea');ck('music volume bounded',(S.musicVolumeI=5,musicVolume()===1));const p=nearestWater('forest',7,1);ck('closest point on river segment',p.x===7&&p.z===5);ck('town no recording emitter',nearestWater('town',0,0)===null);ck('shore source',nearestWater('beach',10,10).x===10);const v=waterPose({x:4,z:0},0,0,0),w=waterPose({x:4,z:0},0,0,Math.PI);ck('camera rotation reverses stereo',v.right>0&&w.right<0);ck('distance attenuation',waterPose({x:20,z:0},0,0,0).gain===0&&v.gain>0);for(const k of Object.keys(musicThemes)){const b=makeMusic(k),a=b.getChannelData(0);ck(k+' loop bounded and finite',b.duration===16&&a.every(x=>Number.isFinite(x)&&Math.abs(x)<.15)&&Math.abs(a[0])<1e-6&&Math.abs(a[a.length-1])<.001)}return r;";
 return new Function(prefix+src.slice(a,b)+checks)();
}

const fs=require('node:fs'),path=require('node:path');const r=runI(fs.readFileSync(path.resolve(__dirname,'../releases/no015-d27-c/japan/web/app/main.js'),'utf8'));for(const n of r)console.log('PASS '+n);console.log(r.length+' PASS 0 FAIL');
