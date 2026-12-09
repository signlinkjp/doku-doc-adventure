// D22-I A: one high-detail coastal broadleaf, only near tropical/canopy trees in high mode.
let islandDrawI=0;
function drawIslandTreeI(x,z,H,angle){
 if(!gl||previewMode||S.quality!=='high'||!['forest','asia_southeast'].includes(S.zone)||islandDrawI>=1||Math.hypot(x-S.x,z-S.z)>7)return false;
 const names=Object.keys(islandTreeI).map(k=>'island-i-'+k);
 for(const [k,d] of Object.entries(islandTreeI)){const key='island-i-'+k;if(!scans015D4[key]){scanData015D4[key]=d;initScans015D4([key]);}}
 if(!names.every(k=>scans015D4[k]?.ready))return false;
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.wildMotion6,0);
 try{gl.uniform3f(loc.pos,x,0,z);gl.uniform3f(loc.sz,H*.84,H,H*.84);gl.uniformMatrix3fv(loc.rotation,false,rotY(angle));gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,1);gl.uniform1f(loc.metallic,0);
 for(const k of names){const s=scans015D4[k],g=s.groups[0];s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;}
 islandDrawI++;return true;
 }finally{gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}
}
window.islandStatusI=()=>({draws:islandDrawI,parts:Object.fromEntries(Object.entries(islandTreeI).map(([k,d])=>[k,{tri:d.groups[0].tri,ready:!!scans015D4['island-i-'+k]?.ready,error:scans015D4['island-i-'+k]?.error||null}]))});
