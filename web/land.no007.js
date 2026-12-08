/* No.007: deterministic environment geometry and collision proxies, fictional game units. */
const Land=(()=>{
 const layouts={forest:[],mainland:[],town:[],beach:[]};
 const clamp=v=>Math.max(.45,Math.min(11.55,v));
 const safe=(zone,x,z,r)=>Math.hypot(x-5,z-5)>r+1.3&&Math.hypot(x-5.85,z-6.55)>r+.65&&Math.hypot(x-z,0)>0.95&&entries.filter(e=>e.zone===zone).every(e=>Math.hypot(x-e.x,z-e.z)>r+1.05)&&Math.hypot(x-zones[zone].supply[0],z-zones[zone].supply[1])>r+.8;
 function add(zone,kind,x,z,w,d,h){let r=Math.hypot(w,d)/2;if(!safe(zone,x,z,r))return;const list=layouts[zone];if(list.some(o=>Math.hypot(o.x-x,o.z-z)<(Math.hypot(o.w,o.d)+Math.hypot(w,d))/2+.18))return;list.push({kind,x,z,w,d,h});}
 for(const zone of ['forest','mainland']){for(let i=0;i<6;i++)for(let j=0;j<6;j++){const x=1+i*1.85+.18*Math.sin(j*7+i),z=1+j*1.85+.16*Math.cos(i*4+j);add(zone,zone==='forest'?(i+j)%3===0?'palm':'tropical':'pine',x,z,.34,.34,1.6+((i*3+j)%5)*.22);}for(const [x,z] of [[1.1,5.7],[10.8,6.4],[6.9,1],[4.1,10.8]])add(zone,'rock',x,z,.65,.6,.35);}
 for(const [x,z,k,w,d,h] of [[1.4,1.4,'house',1.4,1.2,1.15],[4.1,1.4,'house',1.5,1.35,1.2],[8.1,1.5,'clinic',2,1.5,1.45],[10.5,3.9,'house',1.4,1.2,1.3],[1.3,5.8,'house',1.45,1.3,1.25],[10.4,7,'house',1.6,1.3,1.2],[4,10.5,'lab',1.8,1.5,1.45],[7.2,10.6,'house',1.4,1.3,1.2],[1.2,10.9,'house',1.3,1.25,1.15]])add('town',k,x,z,w,d,h);
 for(const [x,z] of [[1,5],[10,5],[2,10],[10,10],[6.7,9.6]])add('beach','palm',x,z,.34,.34,2);
 const props=zone=>layouts[zone]||[];
 const hit=(zone,x,z)=>props(zone).some(o=>Math.abs(x-o.x)<o.w/2+.21&&Math.abs(z-o.z)<o.d/2+.21);
 function step(zone,x,z,dx,dz,dt){let n=Math.hypot(dx,dz)||1;const nx=clamp(x+dx/n*3.7*dt),nz=clamp(z+dz/n*3.7*dt);if(hit(zone,x,z)){if(!hit(zone,nx,nz))return{x:nx,z:nz};const score=(a,b)=>props(zone).reduce((s,o)=>s+Math.max(0,Math.min(o.w/2+.21-Math.abs(a-o.x),o.d/2+.21-Math.abs(b-o.z))),0);if(score(nx,nz)<score(x,z))return{x:nx,z:nz};return{x,z};}if(!hit(zone,nx,z))x=nx;if(!hit(zone,x,nz))z=nz;return{x,z};}
 const path=(zone,x,z)=>zone==='town'?(Math.abs(x-6)<.85||Math.abs(z-6)<.85):['forest','mainland'].includes(zone)&&Math.abs(x-z)<.8;
 const visible=(zone,x,z,r=10)=>props(zone).filter(o=>Math.hypot(o.x-x,o.z-z)<r);
 return {props,hit,step,path,visible};
})();
