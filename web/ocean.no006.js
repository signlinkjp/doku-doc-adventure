/* All dimensions and rates are fictional game units. */
const Ocean=(()=>{
 const obstacles=[[1,1],[2,6],[1,9],[4,1],[9,1],[10,4],[10,10],[5,10],[7,9],[3,9],[10,7],[1,4]].map(([x,z],i)=>({x,z,r:.43,height:.7+i%3*.12}));
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));let target=0,depth=0,vx=0,vz=0,clock=0;
 const reset=()=>{target=depth=vx=vz=clock=0}; const command=d=>target=clamp(target+d,0,3);
 const height=()=>3.1-depth;const status=()=>({depth,target,vx,vz,clock});
 const creatureY=e=>['lion','catfish'].includes(e.id)||['🪼','🐍'].includes(e.icon)?1.05+Math.sin(clock*1.1+e.x)*.23:.12+Math.sin(clock*1.2+e.x)*.06;
 const hazardDistance=(e,x,z)=>Math.hypot(e.x-x,e.z-z,creatureY(e)-height());
 const hit=(x,z,y)=>obstacles.some(o=>y<o.height+.1&&Math.hypot(x-o.x,z-o.z)<o.r+.22);
 function step(dt,x,z,dx,dz){dt=clamp(dt,0,.05);clock+=dt;let next=depth+clamp(target-depth,-1.65*dt,1.65*dt);if(!hit(x,z,3.1-next))depth=next;else target=depth;let len=Math.hypot(dx,dz)||1,b=1-Math.exp(-7*dt);vx+=(dx/len*2.35-vx)*b;vz+=(dz/len*2.35-vz)*b;let nx=clamp(x+vx*dt,.45,11.55),nz=clamp(z+vz*dt,.45,11.55);if(hit(nx,z,height())){nx=x;vx=0}if(hit(nx,nz,height())){nz=z;vz=0}return{x:nx,z:nz}}
 function fish(){return Array.from({length:8},(_,i)=>{let a=clock*.55+i*.31;return{x:6+Math.cos(a)*2.2+Math.sin(i*2)*.21,y:1.55+Math.sin(a*1.6+i)*.25,z:6+Math.sin(a)*1.6,heading:Math.atan2(-Math.sin(a)*2.2,Math.cos(a)*1.6),color:i%3===0?'#e8c579':'#78b4c3'}})}
 return{reset,command,status,height,step,creatureY,hazardDistance,obstacles,hit,fish};})();
