'use strict';
/* No.015-D28-J: the skinned barracuda's bone math, run against the shipped payload.
   Verifies the loop closes, the head stays rigid, movement is bounded and finite. */
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'releases/no015-d27-c/japan/web/app/render.js'), 'utf8');
const payloadText = fs.readFileSync(path.join(root, 'releases/no015-d27-c/japan/web/data/barracuda28j.js'), 'utf8');

const a = src.indexOf('function barraIdentity()');
const b = src.indexOf('function drawBarracudaJ(');
if (a < 0 || b < 0) throw Error('barracuda anchors');

const data = JSON.parse(payloadText.slice(payloadText.indexOf('(') + 1, payloadText.lastIndexOf(')')));
const prefix = `
 const window={addEventListener:()=>{}};
 const BARRA_JOINTS=5;
 const BARRA28J=${JSON.stringify(data)};
 function barraIdentity(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
 function barraMul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
 const barraGpu={ib:[]};
 for(let k=0;k<5;k++){const m=barraIdentity();m[12]=-BARRA28J.joints[k*3];m[13]=-BARRA28J.joints[k*3+1];m[14]=-BARRA28J.joints[k*3+2];barraGpu.ib.push(m)}
`;
const body = src.slice(a, b);

const checks = `
 const out=[];const ck=(n,x,e)=>{if(!x)throw Error(n+(e?' '+e:''));out.push(n)};
 ck('payload is 5 joints',BARRA28J.joints.length/3===5);
 ck('four animated tracks of 49 quaternions',BARRA28J.tracks.length===4&&BARRA28J.tracks.every(t=>t.length===49*4));
 const b0=barraBones(0,0),b1=barraBones(500,0),b2=barraBones(2000,0);
 ck('bone matrices are finite',b0.every(Number.isFinite));
 ck('loop closes after 2 s',b0.every((v,i)=>Math.abs(v-b2[i])<1e-4),Math.max(...b0.map((v,i)=>Math.abs(v-b2[i]))));
 ck('the fish actually moves inside the loop',b0.some((v,i)=>Math.abs(v-b1[i])>1e-3));
 // skin a coarse set of the rest mesh at frame 0 and 500 ms
 function decode(g){const raw=Buffer.from(g.v,'base64');const n=g.vertices;const P=[],J=[],W=[];
  for(let i=0;i<n;i++){const o=i*25;P.push([raw.readInt16LE(o)/32760,raw.readInt16LE(o+2)/32760,raw.readInt16LE(o+4)/32760]);
   J.push([raw[o+17],raw[o+18],raw[o+19],raw[o+20]]);const w=[raw[o+21],raw[o+22],raw[o+23],raw[o+24]];const s=w.reduce((x,y)=>x+y,0)||1;W.push(w.map(v=>v/s))}
  return {P,J,W}}
 const {P,J,W}=decode(BARRA28J.groups[0]);
 const apply=(bones,p,j,w)=>{const o=[0,0,0];for(let k=0;k<4;k++){if(!w[k])continue;const m=bones.slice(j[k]*16,j[k]*16+16);
   for(let r=0;r<3;r++)o[r]+=w[k]*(m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]+m[12+r])}return o};
 let maxMove=0,headMove=0,extent=0,step=Math.max(1,Math.floor(P.length/1500));
 for(let i=0;i<P.length;i+=step){
  const q0=apply(b0,P[i],J[i],W[i]),q1=apply(b1,P[i],J[i],W[i]);
  const d=Math.hypot(q1[0]-q0[0],q1[1]-q0[1],q1[2]-q0[2]);
  if(d>maxMove)maxMove=d;
  if(P[i][2]>0.45&&d>headMove)headMove=d;
  extent=Math.max(extent,Math.abs(q1[0]),Math.abs(q1[1]),Math.abs(q1[2]));
 }
 ck('head stays rigid across the loop',headMove<1e-6,headMove);
 ck('body movement is bounded and visible',maxMove>0.01&&maxMove<0.8,maxMove);
 ck('skinned positions stay inside the model box',extent<1.2,extent);
 ck('every vertex weight set is normalised',W.every(w=>Math.abs(w.reduce((x,y)=>x+y,0)-1)<1e-3));
 return out;
`;

const res = new Function('return (()=>{' + prefix + body + checks + '})()')();
for (const n of res) console.log('PASS ' + n);
console.log(res.length + ' PASS 0 FAIL');
