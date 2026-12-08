#!/usr/bin/env node
// Geometry-only test. No WebGL, Safari or runtime visual validation.
const fs=require('fs'),assert=require('assert'),path=require('path');
const root=path.resolve(__dirname,'..'),w=fs.readFileSync(path.join(root,'web/index.html'),'utf8'),i=fs.readFileSync(path.join(root,'ios/DokuDoc/Web/index.html'),'utf8');assert.equal(w,i);
for(const m of w.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new Function(m[1]);
const src=w.slice(w.indexOf('function makeDetail015D2()'),w.indexOf('const detail015D2='));
const data=new Function(src+';return makeDetail015D2();')();
for(const [k,v] of Object.entries(data)){assert(v.length>0&&v.length%18===0&&v.every(Number.isFinite),k);for(let j=0;j<v.length;j+=6)assert(Math.abs(Math.hypot(...v.slice(j+3,j+6))-1)<1e-6,k);}
const snake=w.match(/function snakeGeometry\(phase,sea\)\{[^\n]+/)[0];const poses=new Function('const buffer=v=>v;const norm=a=>{let l=Math.hypot(...a);return a.map(v=>v/l)};'+snake+';return [false,true].flatMap(sea=>Array.from({length:24},(_,i)=>snakeGeometry(i*Math.PI/12,sea)));')();for(const p of poses){assert.equal(p[0].length+p[1].length,36*12*18*2);assert(p.flat().every(Number.isFinite));}console.log('Geometry validation PASS',Object.keys(data).length,'mesh groups',poses.length,'snake poses');
