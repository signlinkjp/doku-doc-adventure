/* No.015-D26 */


(()=>{'use strict';
const canvas=$('world3d');let gl=null,enabled=true,yaw=Math.PI/4,depth=0,drag=null,dragPointer=null;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true})}catch{};
let soft=null;try{if(!gl)soft=canvas.getContext('2d')}catch{};window.renderDiagnosticsH=()=>({renderer:gl?'WebGL':soft?'Canvas':'none',lost:!!(gl&&gl.isContextLost()),maxTextureSize:gl?gl.getParameter(gl.MAX_TEXTURE_SIZE):null,textureUnits:gl?gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS):null,forest:typeof forestMaterialStatus22==='function'?forestMaterialStatus22():null});window.resetDepth=()=>{depth=0;Ocean.reset()};window.getDepth=()=>Ocean.status().target;window.getOceanState=()=>Ocean.status();window.getCameraYaw=()=>yaw;window.hasWebGL=()=>!!gl;window.has3D=()=>!!(gl||soft);window.is3DActive=()=>enabled&&!!(gl||soft);
$('dive').onclick=()=>{if(isSea(S.zone)){Ocean.command(.55);say('潜水中（ゲーム内）')}};$('surface').onclick=()=>{if(isSea(S.zone)){Ocean.command(-.55);say(Ocean.status().target?'浮上中':'浅瀬に浮上（ゲーム内）')}};
$('turnL').onclick=()=>yaw-=Math.PI/6;$('turnR').onclick=()=>yaw+=Math.PI/6;
$('view').hidden=true;$('view').disabled=true; // Retain automatic fallback for GPU failure, no manual switch.
window.cancelCameraDrag=()=>{const p=dragPointer;dragPointer=null;drag=null;if(p!==null&&canvas.hasPointerCapture(p))canvas.releasePointerCapture(p)};
canvas.onpointerdown=e=>{if(busy||!$('quickMenu').hidden||dragPointer!==null)return;dragPointer=e.pointerId;drag=e.clientX;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(drag!==null&&e.pointerId===dragPointer){yaw+=(e.clientX-drag)*.009;drag=e.clientX}};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===dragPointer)window.cancelCameraDrag()};
if(!gl&&!soft){window.render3D=()=>{$('dive').hidden=$('surface').hidden=!isSea(S.zone)};return}
function shader(type,src){let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
// No.015B GPU: physically based direct-light BRDF; no IBL/shadow-map claim.
let loc={},pp,nn,uv4Loc,tan4Loc,j4Loc=-1,w4Loc=-1,rockTex=null,rockReady=false,gpuError=null,stats015B={draws:0,triangles:0,textured:0};
const GPU015B_VS='attribute vec3 p; attribute vec3 n; attribute vec2 uv4; attribute vec4 tan4; varying mediump vec2 UV4; varying mediump vec4 T4; uniform mat4 vp; uniform vec3 pos,sz; uniform mat3 rotation; uniform float windD; uniform float skinD; uniform mat4 bones[5]; attribute vec4 j4; attribute vec4 w4; uniform mediump float timeD,wildMotion6; varying mediump vec3 world,N,localD; varying mediump float dist; void main(){UV4=uv4;T4=vec4(rotation*tan4.xyz,tan4.w);localD=p;vec3 p6=p;vec3 nS=n;if(skinD>.5){mat4 bm=w4.x*bones[int(j4.x)]+w4.y*bones[int(j4.y)]+w4.z*bones[int(j4.z)]+w4.w*bones[int(j4.w)];p6=(bm*vec4(p,1.)).xyz;nS=mat3(bm)*n;}float t6=timeD*2.2;if(wildMotion6>.5&&wildMotion6<1.5){float r=length(p.xz),a=atan(p.z,p.x+.00001),q=smoothstep(.13,.48,r)*(1.-smoothstep(.17,.42,p.y));p6.y+=q*.025*sin(t6+a*4.-r*9.);p6.xz+=q*.012*vec2(sin(t6+a*3.),cos(t6+a*3.));}else if(wildMotion6>1.5&&wildMotion6<2.5){float bell=smoothstep(.48,.82,p.y),q=1.-smoothstep(.08,.62,p.y),pulse=sin(t6);p6.xz*=1.+bell*.055*pulse;p6.y+=bell*.026*pulse;p6.x+=q*.035*sin(t6-p.y*5.);p6.z+=q*.025*cos(t6-p.y*5.);}else if(wildMotion6>2.5&&wildMotion6<3.5){p6.y=p.y*(1.+.009*sin(t6*.65));}else if(wildMotion6>3.5&&wildMotion6<4.5){float q=smoothstep(.13,.48,abs(p.z));p6.x+=.018*q*sin(t6*1.6-p.z*7.);p6.y+=.010*smoothstep(.30,.75,p.y)*sin(t6+p.x*5.);}else if(wildMotion6>4.5&&wildMotion6<5.5){float r=length(p.xz),q=smoothstep(.18,.46,r),a=atan(p.z,p.x+.00001);p6.y+=.012*q*sin(t6*.45+a*5.);}else if(wildMotion6>5.5&&wildMotion6<6.5){float r=length(p.xz),a=atan(p.z,p.x+.00001),q=smoothstep(.10,.50,r);p6.y+=q*.010*sin(t6*.5+r*6.-a*2.);p6.xz+=.012*q*vec2(sin(t6*.31+a*2.),cos(t6*.27-a*2.));}else if(wildMotion6>6.5&&wildMotion6<7.5){float q=smoothstep(-.5,.5,p.z),w=sin(t6*2.7-p.z*7.0);p6.x+=w*.055*(.25+.75*q);p6.z+=.012*sin(t6*1.3-p.z*4.);p6.y+=.008*sin(t6*1.9+p.z*3.);}else if(wildMotion6>7.5&&wildMotion6<8.5){float q=max(0.,p.y);p6.x+=q*q*.06*sin(t6*1.9+pos.x);p6.z+=q*q*.05*cos(t6*1.7+pos.z);p6.y+=.006*sin(t6*2.3);}else if(wildMotion6>8.5&&wildMotion6<9.5){float r=length(p.xz),q=1.-smoothstep(.05,.55,r),pulse=max(0.,sin(t6*1.7));p6.xz*=1.+q*.10*pulse;p6.y+=q*.03*pulse;}world=rotation*(p6*sz)+pos;float bend=windD*max(p.y,0.)*max(p.y,0.);world.x+=bend*sin(timeD*1.55+pos.x*.83+pos.z*.47);world.z+=bend*.55*sin(timeD*1.17+pos.z*.71);N=normalize(rotation*(nS/max(abs(sz),vec3(.001))));gl_Position=vp*vec4(world,1.);dist=gl_Position.w;}';
const GPU015B_FS='precision mediump float; uniform vec3 color,fogColor,eye; uniform vec2 fogRange; uniform float rockMix,roughness,metallic; uniform sampler2D rockTex,albedo4,normal4,orm4,terrainTex21; uniform float terrainReady21,forestReady22; uniform sampler2D mossColor22,leafNR22,mossNR22; uniform float scan4,landLight4,alpha7,alphaCut,leafAlphaH; varying mediump vec2 UV4; varying mediump vec4 T4; uniform float surfaceD,waterD; uniform mediump float timeD; varying mediump vec3 world,N,localD; varying mediump float dist;\nconst float PI=3.14159265;\nvoid main(){vec3 n=normalize(N),l=normalize(vec3(-.4,.9,.5)),v=normalize(eye-world),h=normalize(l+v);vec3 weights=pow(abs(n),vec3(4.));weights/=max(.001,weights.x+weights.y+weights.z);vec3 tex=vec3(1.);if(rockMix>.01){tex=texture2D(rockTex,world.zy*.65).rgb*weights.x+texture2D(rockTex,world.xz*.65).rgb*weights.y+texture2D(rockTex,world.xy*.65).rgb*weights.z;}float grain=1.;if(surfaceD>.5&&surfaceD<1.5){float q=sin(world.x*15.1+sin(world.z*8.3))*sin(world.z*12.7+sin(world.x*5.2));float broad=sin(world.x*1.7+sin(world.z*1.3))*sin(world.z*1.9);vec2 uv20=world.xz;vec3 ground9=texture2D(rockTex,uv20*.41+vec2(.13,.37)).rgb;vec3 ground20=texture2D(rockTex,mat2(.8,-.6,.6,.8)*uv20*.93).rgb;float grit9=dot(mix(ground9,ground20,.43),vec3(.299,.587,.114));grain=.82+grit9*.29+q*.025+broad*.065;float moss=sin(world.x*.71+sin(world.z*1.17))*sin(world.z*.83+sin(world.x*.94));grain*=.87+.19*smoothstep(-.8,.8,moss);if(landLight4>.5){float patch=sin(world.x*2.1+sin(world.z*1.7))*sin(world.z*2.7+sin(world.x*.9));float fleck=sin(world.x*43.+world.z*19.)*sin(world.z*37.-world.x*13.);grain*=.91+.12*smoothstep(-.65,.65,patch)+.055*fleck;}}else if(surfaceD>1.5&&surfaceD<2.5){grain=.95+.10*sin(localD.y*18.+sin(localD.x*9.))*sin(localD.z*11.); }else if(surfaceD>2.5&&surfaceD<3.5){float rib=abs(sin(localD.z*44.));float seam=abs(sin(abs(localD.x)*32.));grain=.90+.18*rib-.09*(1.-smoothstep(.02,.18,seam));}else if(surfaceD>3.5&&surfaceD<4.5){grain=.94+.10*sin(localD.x*24.+sin(localD.y*15.))*sin(localD.z*19.+localD.y*11.);}if(surfaceD>4.5&&surfaceD<5.5){grain=.83+.19*sin(localD.x*65.+localD.z*47.+sin(localD.y*8.))*sin(localD.x*17.+localD.z*21.); }else if(surfaceD>5.5&&surfaceD<6.5){grain=.92+.08*sin(world.x*8.+world.z*4.+timeD*1.1)*sin(world.z*6.-timeD*.8);}if(surfaceD>6.5&&surfaceD<7.5){float sx=localD.x*76.,sy=atan(localD.z,localD.y+.0001)*9.;float lattice=abs(sin(sx+sy))*abs(sin(sx-sy));grain=.82+.18*smoothstep(.08,.65,lattice); }if(surfaceD>9.5&&surfaceD<10.5){float weave=sin(localD.x*185.)*sin(localD.y*190.);grain=.96+weave*.038+.035*sin(localD.y*35.);}else if(surfaceD>10.5&&surfaceD<11.5){grain=.92+.08*sin(localD.y*34.+localD.x*19.)*sin(localD.z*37.);}vec3 base=pow(clamp(color*grain*mix(vec3(1.),tex*1.45,rockMix),0.,1.),vec3(2.2));float forestR22=roughness; if(surfaceD>11.5&&surfaceD<12.5&&terrainReady21>.5){vec2 uv=world.xz*.52;vec3 a21=texture2D(terrainTex21,uv).rgb,b21=texture2D(terrainTex21,mat2(.8,-.6,.6,.8)*uv*.53+vec2(.17,.31)).rgb;vec3 detail21=mix(a21,b21,.36);float fade21=1.-smoothstep(14.,42.,dist);base=mix(base,pow(clamp(detail21*mix(vec3(1.),color*1.48,.22),0.,1.),vec3(2.2)),.88*fade21);float dx=dot(texture2D(terrainTex21,uv+vec2(.004,0.)).rgb-a21,vec3(.299,.587,.114));float dz=dot(texture2D(terrainTex21,uv+vec2(0.,.004)).rgb-a21,vec3(.299,.587,.114));if(forestReady22>.5){  vec2 uvM=world.xz*.50+vec2(.37,.13);  float patch22=smoothstep(-.40,.45,sin(world.x*.67+sin(world.z*.36)*1.8)*.65+sin(world.z*.72+world.x*.21)*.35);  vec2 uvF=world.xz*.43+vec2(.29,.61);  float soil22=smoothstep(.08,.60,sin(world.x*.29+world.z*.19+sin(world.z*.32))*.6+cos(world.z*.52-world.x*.13)*.4);  vec2 acM=vec2((fract(uvM.x)*.984375+.0078125)*.5,fract(uvM.y)*.984375+.0078125);  vec2 acF=vec2(.5+(fract(uvF.x)*.984375+.0078125)*.5,fract(uvF.y)*.984375+.0078125);  vec2 anM=vec2((fract(uvM.x)*.96875+.015625)*.5,fract(uvM.y)*.96875+.015625);  vec2 anF=vec2(.5+(fract(uvF.x)*.96875+.015625)*.5,fract(uvF.y)*.96875+.015625);  vec3 moss22=texture2D(mossColor22,acM).rgb;  vec3 floor22=texture2D(mossColor22,acF).rgb;  vec3 leafMap22=texture2D(leafNR22,uv).rgb;  vec3 mossMap22=texture2D(mossNR22,anM).rgb;  vec3 mixMap22=mix(mix(leafMap22,mossMap22,patch22),texture2D(mossNR22,anF).rgb,soil22);  vec3 blend22=mix(mix(a21,moss22,patch22),floor22,soil22);  base=mix(base,pow(clamp(blend22,0.,1.),vec3(2.2)),.92*fade21);  vec2 normalXY22=mixMap22.rg*2.-1.;  n=normalize(n+vec3(normalXY22.x,0.,-normalXY22.y)*.34*fade21*(1.-smoothstep(4.,12.,dist)));  forestR22=mix(roughness,clamp(mixMap22.b,.58,1.),fade21);  }else{n=normalize(n+vec3(-dx*.48,0.,-dz*.48)*fade21);}}float r4=forestR22,m4=metallic,ao4=1.,texAlphaH=1.;if(scan4>.5){vec4 tx4=texture2D(albedo4,UV4);texAlphaH=tx4.a;if(leafAlphaH>1.5&&tx4.a<.015)discard;if(alphaCut>.01&&tx4.a<alphaCut)discard;base=pow(tx4.rgb,vec3(2.2));if(scan4<2.5){vec3 orm=texture2D(orm4,UV4).rgb;r4=clamp(roughness*orm.g,.18,1.);m4=clamp(metallic*orm.b,0.,1.);ao4=scan4<1.5?orm.r:1.;vec3 tangent=normalize(T4.xyz-n*dot(n,T4.xyz));vec3 bitangent=cross(n,tangent)*T4.w;vec3 nm=texture2D(normal4,UV4).xyz*2.-1.;n=normalize(mat3(tangent,bitangent,n)*nm);}}if(surfaceD>5.5&&surfaceD<6.5){float wa=world.x*3.4+world.z*1.6+timeD*1.6,wb=world.z*5.2-world.x*1.7-timeD*1.1;n=normalize(vec3(-.09*cos(wa)+.04*cos(wb),1.,-.04*cos(wa)-.10*cos(wb)));r4=.34;float crest=smoothstep(.85,1.,sin(wa)*sin(wb));base=mix(base,vec3(.55,.78,.82),crest*.35);float foam=pow(max(0.,sin(wa*.62+sin(wb*.5))),12.);base=mix(base,vec3(.76,.91,.91),foam*.12);float fres=pow(1.-max(dot(n,v),0.),5.);base=mix(base,vec3(.32,.56,.68),fres*.30);}bool leafIC=(scan4>1.5&&surfaceD>1.5&&surfaceD<2.5)||leafAlphaH>.5;if(leafIC&&dot(n,v)<0.)n=-n;float nl=max(dot(n,l),0.),nv=max(dot(n,v),.001),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);float a=r4*r4,a2=a*a,den=nh*nh*(a2-1.)+1.;float D=a2/max(.001,PI*den*den);float k=(r4+1.)*(r4+1.)/8.;float G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);vec3 F0=mix(vec3(.04),base,m4),F=F0+(1.-F0)*pow(1.-vh,5.);vec3 spec=D*G*F/max(.004,4.*nl*nv);vec3 diffuse=(1.-F)*(1.-m4)*base/PI;vec3 oldAmbient22D=mix(vec3(.34,.31,.27),vec3(.66,.76,.80),n.y*.5+.5);vec3 nw22D=n*n;vec3 env22D=nw22D.x*mix(vec3(0.15788,0.13692,0.10113),vec3(0.34191,0.40417,0.56083),step(0.,n.x))+nw22D.y*mix(vec3(0.13229,0.09160,0.05371),vec3(0.57293,0.72427,1.11073),step(0.,n.y))+nw22D.z*mix(vec3(0.18456,0.19890,0.22692),vec3(0.25500,0.25764,0.30622),step(0.,n.z));vec3 ambient=base*mix(oldAmbient22D,env22D,landLight4*.65);float shade4=1.;if(landLight4>.5){float q=sin(world.x*.9+sin(world.z*1.1)+timeD*.09)*sin(world.z*1.3+sin(world.x*.8));float qh=sin(world.x*1.9+world.z*.67+timeD*.12)*sin(world.z*2.1-world.x*.73);shade4=.46+.54*smoothstep(-.58,.60,q*.82+qh*.18);}vec3 sun12=mix(vec3(1.),vec3(1.08,1.02,.88),landLight4*.65);vec3 lit=ambient*ao4+(diffuse+spec)*nl*1.6*shade4*sun12;if(leafIC){float transIC=abs(dot(n,l));lit=max(lit,base*vec3(.48,.58,.40))+base*vec3(.17,.27,.08)*transIC*(.55+.45*shade4);}if(surfaceD>1.5&&surfaceD<2.5&&scan4<.5){float vein21=.94+.08*sin(localD.x*61.+localD.z*33.);lit=lit*vein21+base*vec3(.13,.19,.04)*max(dot(-n,l),0.)*shade4;}if(surfaceD>4.5&&surfaceD<5.5&&scan4<.5){float bark21=sin(atan(localD.z,localD.x+.00001)*13.+sin(localD.y*16.)*.35);float barkDetailH=sin(localD.x*63.+localD.z*51.+sin(localD.y*9.));lit*=mix(1.,.82+.22*smoothstep(-.6,.7,bark21)+.05*barkDetailH,1.-smoothstep(5.,17.,dist));}if(waterD>.01){float c1=sin(world.x*3.1+world.z*2.4+timeD*.8+sin(world.z*2.));float c2=sin(world.z*4.3-world.x*1.9-timeD*.65);float c3=sin(world.x*1.9-world.z*3.2+timeD*.48);float caustic=pow(max(0.,1.-min(abs(c1),abs(c2))),8.)*(.16+.07*pow(abs(c3),3.))*max(0.,n.y)*waterD*(1.-smoothstep(6.,19.,dist));float depth12=clamp(3.1-world.y,0.,3.1);vec3 absorb12=exp(-depth12*vec3(.115,.042,.017));lit=lit*vec3(.83,.96,1.)*absorb12+base*caustic*exp(-depth12*.14);}vec3 srgb=pow(clamp(lit,0.,1.),vec3(1./2.2));float f=smoothstep(fogRange.x,fogRange.y,dist);float edge7=pow(1.-max(dot(n,v),0.),2.);float outAlpha7=leafAlphaH>1.5?texAlphaH*alpha7:(alpha7<.99?clamp(alpha7+edge7*.30,0.,.92):1.);if(alpha7<.99&&leafAlphaH<1.5)srgb=mix(srgb,vec3(.58,.83,.87),.22+edge7*.21);if(surfaceD>7.5&&surfaceD<8.5){float a9=(1.-smoothstep(.16,.50,length(localD.xz)))*.28;gl_FragColor=vec4(vec3(.055,.075,.05),a9);}else if(surfaceD>12.5&&surfaceD<13.5){float a13=(.18+.82*clamp(localD.y,0.,1.))*(1.-smoothstep(.72,1.,abs(localD.x)));gl_FragColor=vec4(mix(color,vec3(1.),.35),a13*alpha7*.55*(1.-f*.35));}else if(surfaceD>13.5&&surfaceD<14.5){float r14=1.-smoothstep(.04,.50,length(localD.xz));float n14=.70+.30*sin(localD.x*23.+localD.z*17.+timeD*.35);gl_FragColor=vec4(color*1.12,r14*n14*alpha7);}else if(surfaceD>14.5&&surfaceD<15.5){float r15=1.-smoothstep(.04,.50,length(localD.xz));gl_FragColor=vec4(color*1.05,r15*alpha7*.9);}else if(surfaceD>15.5&&surfaceD<16.5){gl_FragColor=vec4(color,alpha7*(.45+.55*sin(localD.x*11.+localD.z*7.+timeD*1.7)));}else gl_FragColor=vec4(mix(srgb,fogColor,f),outAlpha7);}';
if(gl){try{let prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,GPU015B_VS));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,GPU015B_FS));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);for(let n of ['vp','pos','sz','color','rotation','fogColor','fogRange','eye','rockMix','roughness','metallic','rockTex','windD','timeD','surfaceD','waterD','scan4','albedo4','normal4','orm4','landLight4','wildMotion6','alpha7','terrainTex21','terrainReady21','forestReady22','mossColor22','leafNR22','mossNR22','alphaCut','leafAlphaH'])loc[n]=gl.getUniformLocation(prog,n);pp=gl.getAttribLocation(prog,'p');nn=gl.getAttribLocation(prog,'n');j4Loc=gl.getAttribLocation(prog,'j4');w4Loc=gl.getAttribLocation(prog,'w4');uv4Loc=gl.getAttribLocation(prog,'uv4');tan4Loc=gl.getAttribLocation(prog,'tan4');loc.bones=gl.getUniformLocation(prog,'bones[0]');gl.uniform1f(gl.getUniformLocation(prog,'skinD'),0);gl.disableVertexAttribArray(j4Loc);gl.disableVertexAttribArray(w4Loc);gl.uniform1i(loc.albedo4,1);gl.uniform1i(loc.normal4,2);gl.uniform1i(loc.orm4,3);gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.alphaCut,0);gl.uniform1f(loc.leafAlphaH,0);for(let i=1;i<=3;i++){gl.activeTexture(gl.TEXTURE0+i);const placeholder=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,placeholder);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(i===2?[128,128,255,255]:[255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);}gl.activeTexture(gl.TEXTURE0);rockTex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1i(loc.rockTex,0);gl.uniform1i(loc.terrainTex21,4);gl.uniform1f(loc.terrainReady21,0);gl.uniform1f(loc.forestReady22,0);gl.uniform1i(loc.mossColor22,5);gl.uniform1i(loc.leafNR22,6);gl.uniform1i(loc.mossNR22,7);const image=new Image();image.onload=()=>{try{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,rockTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);rockReady=gl.getError()===gl.NO_ERROR}catch(e){gpuError=String(e)}};image.onerror=()=>gpuError='Rock texture decode failed';image.src='data:image/jpeg;base64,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';}catch(e){gpuError=String(e);gl=null;canvas.style.display='none';enabled=false;window.graphicsStatus=()=>({renderer:'2D',error:gpuError});window.render3D=()=>{};return}}

const cube=[],sphere=[];const faces=[[[1,0,0],[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]]],[[-1,0,0],[[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-.5,-.5,-.5]]],[[0,1,0],[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]]],[[0,-1,0],[[-.5,-.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5]]],[[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],[[0,0,-1],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]]]];for(const [n,v] of faces)for(const j of [0,1,2,0,2,3])cube.push(...v[j],...n);
for(let i=0;i<6;i++)for(let j=0;j<8;j++){function point(a,b){let t=a*Math.PI/6,f=b*2*Math.PI/8;return [Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)]}let v=[point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)];for(let k of [0,1,2,0,2,3])sphere.push(...v[k].map(x=>x*.5),...v[k])}
let perf8={allocated:0,uploaded:0,bytes:0,culled:0,culledTriangles:0,frames:0,lastMs:0,frameGap:0},planes8=[];
function buffer(v){let radius=0;for(let i=0;i<v.length;i+=6)radius=Math.max(radius,v[i]*v[i]+v[i+1]*v[i+1]+v[i+2]*v[i+2]);perf8.allocated++;return {b:null,v,count:v.length/6,radius8:Math.sqrt(radius)}}
function upload8(m){if(m.b)return;let b=gl.createBuffer();if(!b)throw Error('vertex buffer unavailable');gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);m.b=b;perf8.uploaded++;perf8.bytes+=m.v.length*4}
function frustum8(a){planes8=[];for(let axis=0;axis<3;axis++)for(let sign of [-1,1]){let v=[0,1,2,3].map(i=>a[i*4+3]+sign*a[i*4+axis]),l=Math.hypot(v[0],v[1],v[2]);if(l>1e-9)planes8.push(v.map(x=>x/l))}}
function outside8(m,x,y,z,w,h,d){const r=m.radius8*Math.max(Math.abs(w),Math.abs(h),Math.abs(d))+.35;return planes8.some(p=>p[0]*x+p[1]*y+p[2]*z+p[3]<-r)}
window.performanceStatus8=()=>({...perf8,pending:perf8.allocated-perf8.uploaded,pixels:canvas.width*canvas.height,frameSubmitMs:perf8.lastMs});const A006=Object.fromEntries(Object.entries({"ground-grass":[0.5,0.0,0.5,0.0,1.0,-0.0,-0.5,0.0,-0.5,0.0,1.0,-0.0,-0.5,0.0,0.5,0.0,1.0,-0.0,-0.5,0.0,-0.5,-0.0,1.0,0.0,0.5,0.0,0.5,-0.0,1.0,0.0,0.5,0.0,-0.5,-0.0,1.0,0.0],"ground-riveropen":[-0.217,0.0,0.5,0.0,1.0,-0.0,-0.5,0.0,0.217,0.0,1.0,-0.0,-0.5,0.0,0.5,0.0,1.0,-0.0,0.5,0.0,-0.5,0.0,1.0,-0.0,-0.5,0.0,0.217,0.0,1.0,-0.0,-0.217,0.0,0.5,0.0,1.0,-0.0,-0.5,0.0,-0.5,-0.0,1.0,0.0,-0.5,0.0,0.217,-0.0,1.0,0.0,0.5,0.0,-0.5,-0.0,1.0,0.0,0.5,0.0,-0.5,0.0,1.0,-0.0,-0.217,0.0,0.5,0.0,1.0,-0.0,0.217,0.0,0.5,0.0,1.0,-0.0,0.5,0.0,-0.5,-0.0,1.0,-0.0,0.217,0.0,0.5,-0.0,1.0,-0.0,0.5,0.0,-0.217,-0.0,1.0,-0.0,0.5,0.0,0.5,0.0,1.0,0.0,0.5,0.0,-0.217,0.0,1.0,0.0,0.217,0.0,0.5,0.0,1.0,0.0],"cliff-corner-rock":[0.042125,0.0,-0.042125,0.9486833,0.0,-0.3162277,0.08425,1.0,0.08425,0.9486833,0.0,-0.3162277,0.08425,0.0,0.08425,0.9486833,0.0,-0.3162277,0.08425,1.0,0.08425,0.9486833,0.0,-0.3162277,0.042125,0.0,-0.042125,0.9486833,0.0,-0.3162277,0.042125,1.0,-0.042125,0.9486833,0.0,-0.3162277,-0.08425,1.0,0.08425,0.0,1.0,0.0,0.042125,1.0,-0.042125,0.0,1.0,0.0,-0.08425,1.0,-0.08425,0.0,1.0,0.0,0.042125,1.0,-0.042125,0.0,1.0,-0.0,-0.08425,1.0,0.08425,0.0,1.0,-0.0,0.08425,1.0,0.08425,0.0,1.0,-0.0,0.042125,0.0,-0.042125,-0.0,-1.0,-0.0,-0.08425,0.0,0.08425,-0.0,-1.0,-0.0,-0.08425,0.0,-0.08425,-0.0,-1.0,-0.0,-0.08425,0.0,0.08425,0.0,-1.0,0.0,0.042125,0.0,-0.042125,0.0,-1.0,0.0,0.08425,0.0,0.08425,0.0,-1.0,0.0,-0.08425,1.0,-0.08425,0.3162276,0.0,-0.9486833,0.042125,0.0,-0.042125,0.3162276,0.0,-0.9486833,-0.08425,0.0,-0.08425,0.3162276,0.0,-0.9486833,0.042125,0.0,-0.042125,0.3162276,0.0,-0.9486833,-0.08425,1.0,-0.08425,0.3162276,0.0,-0.9486833,0.042125,1.0,-0.042125,0.3162276,0.0,-0.9486833,0.08425,1.0,0.08425,-0.0,0.0,1.0,-0.08425,0.0,0.08425,-0.0,0.0,1.0,0.08425,0.0,0.08425,-0.0,0.0,1.0,-0.08425,0.0,0.08425,0.0,-0.0,1.0,0.08425,1.0,0.08425,0.0,-0.0,1.0,-0.08425,1.0,0.08425,0.0,-0.0,1.0,-0.08425,1.0,-0.08425,-1.0,0.0,0.0,-0.08425,0.0,0.08425,-1.0,0.0,0.0,-0.08425,1.0,0.08425,-1.0,0.0,0.0,-0.08425,0.0,0.08425,-1.0,-0.0,-0.0,-0.08425,1.0,-0.08425,-1.0,-0.0,-0.0,-0.08425,0.0,-0.08425,-1.0,-0.0,-0.0]}).map(([k,v])=>[k,buffer(v)]));window.assetGeometryCounts=()=>Object.fromEntries(Object.entries(A006).map(([k,v])=>[k,v.count/3]));const C=buffer(cube),B=buffer(sphere),F=buffer([-.5,0,-.5,0,1,0,-.5,0,.5,0,1,0,.5,0,.5,0,1,0,-.5,0,-.5,0,1,0,.5,0,.5,0,1,0,.5,0,-.5,0,1,0]);let bound=null;
function rgb(s){return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255)}
let vp,triangles=[],sw=0,sh=0,previewMode=false;
let fogRGB=[.65,.76,.72],fogNear=7,fogFar=25,background013=false,terrainEye013=null;
const clamp01=v=>Math.max(0,Math.min(1,v));
const fogAmount=d=>{let f=clamp01((d-fogNear)/(fogFar-fogNear));return f*f*(3-2*f)};
function tint(c,amount){return '#'+rgb(c).map(v=>Math.round(clamp01(v+amount)*255).toString(16).padStart(2,'0')).join('')}

let previewBounds10=null;
function collectPreview10(m,x,y,z,w,h,d,R){let b=m.bounds10;if(!b){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let i=0;i<m.v.length;i+=6)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],m.v[i+j]);hi[j]=Math.max(hi[j],m.v[i+j])}b=m.bounds10=[lo,hi]}for(let i=0;i<8;i++){let a=b[i&1][0]*w,v=b[(i>>1)&1][1]*h,z0=b[(i>>2)&1][2]*d,p=[x+R[0]*a+R[3]*v+R[6]*z0,y+R[1]*a+R[4]*v+R[7]*z0,z+R[2]*a+R[5]*v+R[8]*z0];for(let j=0;j<3;j++){previewBounds10[0][j]=Math.min(previewBounds10[0][j],p[j]);previewBounds10[1][j]=Math.max(previewBounds10[1][j],p[j])}}}
let humanTransformD26=null;let previewQueue11=null,creatureSurface015D=false;function mesh(m,x,y,z,w,h,d,c,R=unit){if(humanTransformD26){const [ax,ay,az,k]=humanTransformD26;x=ax+(x-ax)*k;y=ay+(y-ay)*k;z=az+(z-az)*k;w*=k;h*=k;d*=k;}if(previewQueue11){previewQueue11.push({m,x,y,z,w,h,d,c,R});collectPreview10(m,x,y,z,w,h,d,R);return}if(previewBounds10){collectPreview10(m,x,y,z,w,h,d,R);return}if(!gl||previewMode){const v=m.v,base=rgb(c),project=(a,b,c)=>[R[0]*a+R[3]*b+R[6]*c,R[1]*a+R[4]*b+R[7]*c,R[2]*a+R[5]*b+R[8]*c];for(let i=0;i<v.length;i+=18){let clip=[],depth=0,light=0;for(let j=0;j<18;j+=6){let p=project(v[i+j]*w,v[i+j+1]*h,v[i+j+2]*d),X=p[0]+x,Y=p[1]+y,Z=p[2]+z;let q=vp[3]*X+vp[7]*Y+vp[11]*Z+vp[15];clip.push([(vp[0]*X+vp[4]*Y+vp[8]*Z+vp[12]),(vp[1]*X+vp[5]*Y+vp[9]*Z+vp[13]),q]);let n=project(v[i+j+3]/Math.max(.001,w),v[i+j+4]/Math.max(.001,h),v[i+j+5]/Math.max(.001,d));light+=.65+.35*Math.max(0,(-.4*n[0]+.9*n[1]+.5*n[2])/(1.11*(Math.hypot(...n)||1)))}
let poly=[];for(let k=0;k<clip.length;k++){let a=clip[k],b=clip[(k+1)%clip.length],ai=a[2]>=.12,bi=b[2]>=.12;if(ai)poly.push(a);if(ai!==bi){let t=(.12-a[2])/(b[2]-a[2]);poly.push(a.map((v,j)=>v+(b[j]-v)*t))}}if(poly.length<3)continue;
let pts=poly.map(p=>[(p[0]/p[2]+1)*sw/2,(1-p[1]/p[2])*sh/2]);depth=poly.reduce((sum,p)=>sum+p[2],0)/poly.length;let area=0;for(let k=0;k<pts.length;k++){let a=pts[k],b=pts[(k+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1]}if(Math.abs(area)<.08||pts.every(p=>p[0]<0)||pts.every(p=>p[0]>sw)||pts.every(p=>p[1]<0)||pts.every(p=>p[1]>sh))continue;const colorAt=q=>{let f=previewMode?0:fogAmount(q);return 'rgb('+base.map((a,i)=>Math.round(255*(a*light/3*(1-f)+fogRGB[i]*f))).join(',')+')'};triangles.push({pts,depth,ground:m.ground===true,background:background013,layer:m.layer||0,color:colorAt(depth),base:c})}return}if(outside8(m,x,y,z,w,h,d)){perf8.culled++;perf8.culledTriangles+=m.count/3;return}if(bound!==m){upload8(m);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.enableVertexAttribArray(pp);gl.enableVertexAttribArray(nn);gl.vertexAttribPointer(pp,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(nn,3,gl.FLOAT,false,24,12);bound=m}gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,w,h,d);gl.uniformMatrix3fv(loc.rotation,false,R);gl.uniform3fv(loc.color,rgb(c));const rock=(m===A006['cliff-corner-rock']||m.rock015D3)&&rockReady&&S.quality!=='low';gl.uniform1f(loc.rockMix,rock?.72:0);const detailD=S.quality!=='low';const styleD=detailD?(m===shadow013?8:m===roof013&&S.zone==='town'?3:m.style015D|| (m.ground?1:creatureSurface015D===7?7:creatureSurface015D?4:0)):0;gl.uniform1f(loc.surfaceD,styleD);gl.uniform1f(loc.windD,detailD&&m.wind015D?Math.min(.14,h*.045):0);gl.uniform1f(loc.roughness,detailD&&m.roughness015D3!==undefined?m.roughness015D3:rock?.88:styleD===2?.62:styleD===3?.76:styleD===4?.66:.73);gl.uniform1f(loc.metallic,detailD?(m.metallic015D3||0):0);gl.drawArrays(gl.TRIANGLES,0,m.count);stats015B.draws++;stats015B.triangles+=m.count/3;if(rock)stats015B.textured++}const box=(...a)=>mesh(C,...a),ball=(...a)=>mesh(B,...a);
const norm=a=>{let l=Math.hypot(...a);return a.map(v=>v/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function mul(a,b){let c=[];for(let j=0;j<4;j++)for(let i=0;i<4;i++)c[j*4+i]=a[i]*b[j*4]+a[4+i]*b[j*4+1]+a[8+i]*b[j*4+2]+a[12+i]*b[j*4+3];return c}
function camera(eye,target,aspect){let z=norm(eye.map((v,i)=>v-target[i])),x=norm(cross([0,1,0],z)),y=cross(z,x);let view=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];let f=1/Math.tan(Math.PI/5.5),a=.1,b=80;return mul([f/aspect,0,0,0,0,f,0,0,0,0,(b+a)/(a-b),-1,0,0,2*b*a/(a-b),0],view)}
/* Original stylized educational geometry, no external assets. Not identification-grade. */
const unit=[1,0,0,0,1,0,0,0,1];
const rotY=a=>[Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)];
function orient(a,b){let y=norm(b.map((q,i)=>q-a[i])),ref=Math.abs(y[1])>.92?[1,0,0]:[0,1,0],x=norm(cross(y,ref)),z=cross(x,y);return [...x,...y,...z]}
function spin(p,a){let c=Math.cos(a),s=Math.sin(a);return [p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c]}
function limb(a,b,r,c,r2=r){let len=Math.hypot(...b.map((v,i)=>v-a[i]));if(len<.0001)return;mesh(T,...a.map((v,i)=>(v+b[i])/2),r,len,r2,c,orient(a,b))}
function cylinder(){let v=[];for(let i=0;i<10;i++){let a=i*Math.PI/5,b=(i+1)*Math.PI/5,p=[Math.cos(a)*.5,0,Math.sin(a)*.5],q=[Math.cos(b)*.5,0,Math.sin(b)*.5];let r=[p[0]*.76,.5,p[2]*.76],s=[q[0]*.76,.5,q[2]*.76],u=[p[0],-.5,p[2]],w=[q[0],-.5,q[2]],n=norm([p[0]+q[0],0,p[2]+q[2]]);for(let k of [u,r,s,u,s,w])v.push(...k,...n);for(let k of [r,[0,.5,0],s])v.push(...k,0,1,0);for(let k of [u,w,[0,-.5,0]])v.push(...k,0,-1,0)}return buffer(v)}
const T=cylinder();
function profile(rings,n=10){const v=[];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;let [y,r]=rings[j],[h,s]=rings[j+1];let p=[r*Math.cos(a),y,r*Math.sin(a)],q=[r*Math.cos(b),y,r*Math.sin(b)],u=[s*Math.cos(a),h,s*Math.sin(a)],w=[s*Math.cos(b),h,s*Math.sin(b)];let normal=norm([Math.cos((a+b)/2)*(h-y),r-s,Math.sin((a+b)/2)*(h-y)]);for(let k of [p,u,w,p,w,q])v.push(...k,...normal)}return buffer(v)}
const CAP=profile([[-.35,0],[-.32,.33],[-.15,.52],[.05,.48],[.3,.25],[.38,0]],16),BELL=profile([[-.35,.42],[-.28,.49],[.12,.44],[.32,.3],[.39,0]],16),SHELL=profile([[-.5,.08],[-.27,.25],[.08,.48],[.25,.41],[.37,.27],[.5,0]],12);
// Continuous undulating snake, cached in eight mesh poses. Two material strips, no runtime GPU buffer allocation.
function snakeGeometry(phase,sea){let a=[],b=[];const N=36,K=12;function center(i){let t=i/N;return [(t-.5)*1.42,sea?.055*Math.sin(t*6+phase):.015*Math.sin(t*3.4+phase),Math.sin(t*6.5+phase)*.19]};function ring(i,k){let t=i/N,c=center(i),r=.083*(.035+.965*Math.min(1,t*3.4))*(1-.36*Math.pow(t,5)),f=k*2*Math.PI/K;let j=Math.max(0,i-1),k2=Math.min(N,i+1),p=center(j),q=center(k2),a=Math.atan2(q[2]-p[2],q[0]-p[0]);return [c[0]-Math.sin(a)*Math.sin(f)*r,c[1]+Math.cos(f)*r,c[2]+Math.cos(a)*Math.sin(f)*r]};for(let i=0;i<N;i++)for(let k=0;k<K;k++){let v=(sea?Math.floor(i/3)%2===0:Math.sin(i*.75+Math.cos(k*2*Math.PI/K)*1.9)>.42)?b:a;let slope=(center(i+1)[2]-center(i)[2])/(1.42/N),angle=(k+.5)*2*Math.PI/K;let n=norm([-slope*Math.sin(angle),Math.cos(angle),Math.sin(angle)]);for(let p of [ring(i,k),ring(i+1,k),ring(i+1,k+1),ring(i,k),ring(i+1,k+1),ring(i,k+1)])v.push(...p,...n)}return [buffer(a),buffer(b),center(N),center(N-1),center(0),center(1)]}
const snakePoseCount015D=24;const snakes=[false,true].map(sea=>Array.from({length:snakePoseCount015D},(_,i)=>snakeGeometry(i*2*Math.PI/snakePoseCount015D,sea)));
const modelTypes={habu:'viper',hime:'viper',taiwan:'viper',seasnake:'sea-snake',fungi:'mushroom',mush2:'mushroom',mush3:'mushroom',jelly:'box-jelly',physalia:'float',velella:'float',star:'starfish',octo:'octopus',stone:'stonefish',lion:'lionfish',catfish:'catfish',urchin:'urchin',flowerurchin:'urchin',cone:'cone',anemone:'anemone',anemone2:'anemone',alocasia:'plant',flower:'plant',veratrum:'plant',gloriosa:'plant',colchicum:'plant',snowflake:'plant',cleaner:'bottle',coconut:'crab',medicine:'medicine',battery:'battery'};
Object.assign(modelTypes,lesson8Models);
function detailed(e,t,x=e.x,z=e.z,y=0){let previous=creatureSurface015D;creatureSurface015D=e.id==='habu'?7:true;try{detailed015D(e,t,x,z,y)}finally{creatureSurface015D=previous}}
// D5: original illustrative meshes, not identification-grade.
function buildWild015D5(){
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{let l=Math.hypot(...v);return v.map(x=>x/l)};
 function tri(out,a,b,c){let n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-9)return;for(let p of [a,b,c])out.push(...p,...n.map(x=>x/l))}
 function quad(out,a,b,c,d){tri(out,a,b,c);tri(out,a,c,d)}
 function tube(out,pts,r,K=8){let rings=pts.map((p,i)=>{let t=unit(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(0,i-1)])),a=unit(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),b=cross(t,a);return Array.from({length:K},(_,k)=>p.map((x,j)=>x+r[i]*(a[j]*Math.cos(k*2*Math.PI/K)+b[j]*Math.sin(k*2*Math.PI/K))))});for(let i=0;i<rings.length-1;i++)for(let k=0;k<K;k++){let j=(k+1)%K;quad(out,rings[i][k],rings[i+1][k],rings[i+1][j],rings[i][j])}}
 const frames=16,octo=[],jelly=[];
 for(let f=0;f<frames;f++){let phase=f*Math.PI*2/frames,arms=[],spots=[],tentacles=[],bell=[];
  for(let i=0;i<8;i++){let a=i*Math.PI/4,pts=[],rad=[];for(let j=0;j<=12;j++){let q=j/12,angle=a+.32*q*Math.sin(phase+i*.9+q*4),r=.12+.44*q;pts.push([Math.cos(angle)*r,.24*(1-q)+.042+.07*q*q*(1+Math.sin(phase+i*.85-q*4)),Math.sin(angle)*r]);rad.push(.066*(1-q)*.92+.006)}tube(arms,pts,rad,8);
   for(let j=2;j<=10;j+=2){let p=pts[j],r=rad[j],center=[p[0],p[1]+r*.92,p[2]],R=r*.52;for(let k=0;k<12;k++){let x=k*Math.PI/6,y=(k+1)*Math.PI/6;let P=(a,rr)=>[center[0]+Math.cos(a)*rr,center[1]+.002,center[2]+Math.sin(a)*rr];quad(spots,P(x,R*.61),P(y,R*.61),P(y,R),P(x,R))}}
  }
  // Rounded square bell with four corner groups; multiple trailing filaments.
  let pulse=Math.sin(phase),rings=[];for(let j=0;j<=9;j++){let q=j/9,r=.32*Math.sin(q*Math.PI*.5)*(1-.09*pulse);rings.push(Array.from({length:32},(_,k)=>{let a=k*Math.PI*2/32,c=Math.cos(a),s=Math.sin(a);return [r*Math.sign(c)*Math.sqrt(Math.abs(c)),.68-q*.43*(1+.12*pulse),r*Math.sign(s)*Math.sqrt(Math.abs(s))]}))}
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<32;k++){let i=(k+1)%32;quad(bell,rings[j][k],rings[j][i],rings[j+1][i],rings[j+1][k])}
  for(let i=0;i<4;i++)for(let k=0;k<3;k++){let a=Math.PI/4+i*Math.PI/2+(k-1)*.09,pts=[],rs=[];for(let j=0;j<=12;j++){let q=j/12,r=.30*(1-.09*pulse);pts.push([Math.cos(a)*r+.064*q*Math.sin(phase-q*5+i+k*.55),.25-q*.78*(1+.04*pulse),Math.sin(a)*r+.054*q*Math.cos(phase-q*4+i+k*.7)]);rs.push(.011*(1-q*.78))}tube(tentacles,pts,rs,5)}
  octo.push({arms,spots});jelly.push({bell,tentacles});
 }
 let stone=[],spines=[];const rings=Array.from({length:15},(_,i)=>{let q=i/14,x=-.5+q*.98,w=.13+.15*Math.sin(q*Math.PI),h=.075+.16*Math.sin(q*Math.PI);return Array.from({length:20},(_,k)=>{let a=k*Math.PI/10,noise=1+.12*Math.sin(i*7.1+k*3.7)+.05*Math.sin(k*8.3-i*2.1);return [x,.21+Math.cos(a)*h*noise,Math.sin(a)*w*noise]})});for(let i=0;i<14;i++)for(let k=0;k<20;k++){let j=(k+1)%20;quad(stone,rings[i][k],rings[i+1][k],rings[i+1][j],rings[i][j])}
 for(let i=0;i<13;i++){let x=-.36+i*.052,h=.08+.09*Math.sin(i*Math.PI/13);tube(spines,[[x,.34,0],[x-.035,.34+h,0]],[.016,.001],5)}
 return {octo,jelly,stone,spines};
}
const wild015D5=(()=>{let d=buildWild015D5();return {octo:d.octo.map(f=>({arms:buffer(f.arms),spots:buffer(f.spots)})),jelly:d.jelly.map(f=>({bell:buffer(f.bell),tentacles:buffer(f.tentacles)})),stone:buffer(d.stone),spines:buffer(d.spines)}})();
window.wildStatus015D5=()=>({octoFrames:wild015D5.octo.length,jellyFrames:wild015D5.jelly.length,stoneTriangles:wild015D5.stone.count/3,spineTriangles:wild015D5.spines.count/3});

// D11 original procedural anatomy. Illustrative, not an identification-grade scan.
function loft11(rings,K=24,axis='y'){
 const points=rings.map(([h,a,b,c=0,d=0])=>Array.from({length:K},(_,j)=>{let t=j*2*Math.PI/K;return axis==='y'?[c+a*Math.cos(t),h,d+b*Math.sin(t)]:[h,c+a*Math.cos(t),d+b*Math.sin(t)]}));
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);let out=[];const normals=points.map((r,i)=>r.map((p,j)=>{let tangent=sub(r[(j+1)%K],r[(j+K-1)%K]),axial=sub(points[Math.min(i+1,points.length-1)][j],points[Math.max(0,i-1)][j]);let n=norm(axis==='y'?cross(axial,tangent):cross(tangent,axial));return n}));
 const put=(i,j)=>out.push(...points[i][j%K],...normals[i][j%K]);for(let i=0;i<points.length-1;i++)for(let j=0;j<K;j++){put(i,j);put(i+1,j);put(i+1,j+1);put(i,j);put(i+1,j+1);put(i,j+1)}return out;
}
function makeAnatomy11(){let a={};const set=(n,r,k=24,axis='y')=>a[n]=buffer(loft11(r,k,axis));
 set('torso',[[.49,.001,.001],[.50,.15,.12],[.57,.17,.13],[.69,.18,.13],[.82,.205,.145],[.91,.223,.13],[.965,.18,.106],[1.00,.09,.075],[1.01,.001,.001]]);
 set('head',[[1.018,.001,.001],[1.035,.067,.074,0,.022],[1.078,.112,.112,0,.025],[1.135,.143,.137,0,.007],[1.21,.15,.145],[1.27,.142,.13],[1.325,.112,.11],[1.36,.06,.055],[1.37,.001,.001]],32);
 set('pack',[[.56,.001,.001,0,-.20],[.57,.115,.065,0,-.215],[.62,.155,.099,0,-.225],[.76,.16,.11,0,-.23],[.88,.145,.095,0,-.22],[.94,.11,.066,0,-.21],[.955,.001,.001,0,-.20]],20);
 // unit length tapered limb, radius in x/z, smooth longitudinal normals.
 set('limb',[[0,.001,.001],[.02,.43,.43],[.15,.48,.46],[.48,.40,.39],[.80,.32,.32],[.98,.29,.29],[1,.001,.001]],16);
 set('habuHead',[[-.078,.001,.001],[ -.075,.038,.041],[-.038,.051,.096],[.018,.056,.108],[.067,.044,.086],[.126,.035,.055],[.162,.028,.038],[.173,.001,.001]],24,'x');
 for(const k of ['torso','pack','limb']){a[k].style015D=10;a[k].roughness015D3=.85}a.head.roughness015D3=.76;a.habuHead.style015D=7;return a;
}
const anatomy11=makeAnatomy11();
function makeHabu11(phase){const N=64,K=24,groups=[[],[],[]],centers=[],radii=[];for(let i=0;i<=N;i++){let u=i/N;centers.push([(u-.5)*1.65,.093+.009*Math.sin(u*12+phase),.205*Math.sin(u*7.0+phase)+.048*Math.sin(u*13-phase*.5)]);radii.push(.083*(.025+.975*Math.min(1,u*4.4))*(1-.48*Math.pow(u,8)))}
 let rings=[],normals=[];for(let i=0;i<=N;i++){let A=centers[Math.max(0,i-1)],B=centers[Math.min(N,i+1)],t=norm(B.map((x,j)=>x-A[j])),side=norm(cross(t,[0,1,0])),up=norm(cross(side,t));rings.push([]);normals.push([]);for(let k=0;k<K;k++){let a=k*2*Math.PI/K,n=up.map((v,j)=>v*Math.cos(a)*.90+side[j]*Math.sin(a));rings[i].push(centers[i].map((v,j)=>v+n[j]*radii[i]));normals[i].push(norm(up.map((v,j)=>v*Math.cos(a)/.90+side[j]*Math.sin(a))))}}
 for(let i=0;i<N;i++)for(let k=0;k<K;k++){let a=(k+.5)*2*Math.PI/K,side=Math.sin(a),top=Math.cos(a),u=(i+.5)/N,pattern=Math.cos(u*54+1.7*Math.sin(a*2)+.6*Math.sin(u*17))+.60*Math.cos(a*4+u*11);let m=top<-.59?2:pattern>(top>.25?.30:.58)?1:0;for(let [j,l] of [[i,k],[i+1,k],[i+1,k+1],[i,k],[i+1,k+1],[i,k+1]])groups[m].push(...rings[j][l%K],...normals[j][l%K])}return {groups,head:centers[N],neck:centers[N-1]};
}
const habu11=Array.from({length:16},(_,i)=>{let f=makeHabu11(i*2*Math.PI/16);return {head:f.head,neck:f.neck,groups:f.groups.map(v=>{let m=buffer(v);m.style015D=7;m.roughness015D3=.59;return m})}});
let realismDraws11={habu:0,human:0,rock:0};window.realismStatus11=()=>({draws:{...realismDraws11},habuPoses:habu11.length,habuTriangles:habu11[0].groups.reduce((n,m)=>n+m.count/3,0),anatomy:Object.fromEntries(Object.entries(anatomy11).map(([k,m])=>[k,m.count/3])),rockTriangles:rock11.count/3});
function rockShape11(){let r=[];for(let i=0;i<=12;i++){let q=i/12,h=q,rad=Math.max(.003,Math.sin(Math.PI*q)**.64);r.push([h,rad*.49,rad*.45,.07*Math.sin(q*4),.045*Math.sin(q*7)])}let v=loft11(r,28);for(let i=0;i<v.length;i+=6){let x=v[i],y=v[i+1],z=v[i+2],k=1+.09*Math.sin(x*23+y*12)*Math.sin(z*17-y*8);v[i]*=k;v[i+2]*=k}return buffer(v)}const rock11=rockShape11();rock11.rock015D3=true;rock11.roughness015D3=.93;rock11.style015D=11;
// D22-F existing staged Quaternius CC0 moss rocks, normalized to collision footprint.
let mossRocksF=[];
function mossRockF(x,z,w,h,d){if(natureRockG(x,z,w,h,d))return;let id=Math.min(1,Math.floor(rnd013(x*31+z*19)*2));if(!mossRocksF[id])return;for(const p of mossRocksF[id])mesh(p.m,x,0,z,w,h,d,p.moss?'#536d36':'#92948a',rotY(x*.17+z*.21));}
window.mossRockStatusF=()=>mossRocksF.map(a=>a.reduce((s,p)=>s+p.m.count/3,0));
function rockDraw11(x,z,w,h,d){if(gl&&S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<8){mesh(rock11,x,0,z,w,h,d,'#8d9383',rotY(x*.17+z*.21));realismDraws11.rock++;return}mesh(A006['cliff-corner-rock'],x,0,z,w*5,h,d*5,'#8e9e91')}

// D12 illustrative geometry for venomous marine species (not species ID models).
function makeMarineD12(){const cone=[],urchin=[],fin=[],ribs=[];function tri(out,a,b,c){const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-9)return;for(const p of [a,b,c])out.push(...p,...n.map(x=>x/l))}const quad=(o,a,b,c,d)=>{tri(o,a,b,c);tri(o,a,c,d)};
// tapered shell with stepped spire and spiral grooves
const P=(j,k)=>{let t=j/28,a=k*Math.PI/24,r=t<.20?.034+.18*Math.sin(t/.20*Math.PI/2):.214*Math.pow(Math.max(.008,1-(t-.20)/.80),.66)+.007;let groove=1+.025*Math.sin(a*3+t*90);return [Math.cos(a)*r*groove,.52*(1-t),Math.sin(a)*r*groove]};for(let j=0;j<28;j++)for(let k=0;k<48;k++)quad(cone,P(j,k),P(j+1,k),P(j+1,k+1),P(j,k+1));
// dense, individual tapered spines, Fibonacci sphere positions. tips vary in length.
for(let i=0;i<104;i++){let y=.04+.96*(i+.5)/104,a=i*2.399963,r=Math.sqrt(1-y*y),n=[r*Math.cos(a),y,r*Math.sin(a)],u=[-Math.sin(a),0,Math.cos(a)],v=[n[1]*u[2],n[2]*u[0]-n[0]*u[2],-n[1]*u[0]],base=n.map(x=>x*.18),tip=n.map(x=>x*(.42+.08*Math.sin(i*3.7)));for(let k=0;k<5;k++){let b=k*Math.PI*2/5,c=(k+1)*Math.PI*2/5,f=a=>base.map((x,j)=>x+.011*(u[j]*Math.cos(a)+v[j]*Math.sin(a)));tri(urchin,f(b),f(c),tip)}}
// fan-shaped pectoral fin, web between rays and coloured narrow ribs
const F=(k,r)=>{let a=-1.05+k*2.1/14;return [Math.sin(a)*r,.035*Math.sin(k*.7)*r,Math.cos(a)*r]};for(let k=0;k<14;k++)for(let j=0;j<7;j++){let a=.025+j*.069,b=a+.069;quad(fin,F(k,a),F(k+1,a),F(k+1,b),F(k,b))}for(let k=0;k<=14;k++){let p=F(k,.025),q=F(k,.51),d=[.005,.009,0];quad(ribs,p,q,q.map((x,j)=>x+d[j]),p.map((x,j)=>x+d[j]))}return {cone,urchin,fin,ribs};}
const marineRawD12=makeMarineD12();
const marineD12=Object.fromEntries(Object.entries(marineRawD12).map(([k,v])=>[k,buffer(v)]));
function finWeightsD12(x,y,z){let w=Math.max(0,Math.min(1,(Math.hypot(x,z)-.10)/.34));return w*w*(3-2*w)}
function skinFinD12(v,angle){let out=[],c=Math.cos(angle),s=Math.sin(angle),pivot=.18;for(let i=0;i<v.length;i+=6){let [x,y,z,nx,ny,nz]=v.slice(i,i+6),w=finWeightsD12(x,y,z),Y=y*c-(z-pivot)*s,Z=pivot+y*s+(z-pivot)*c,Ny=ny*c-nz*s,Nz=ny*s+nz*c,normal=[nx,ny+(Ny-ny)*w,nz+(Nz-nz)*w],len=Math.hypot(...normal)||1;out.push(x,y+(Y-y)*w,z+(Z-z)*w,...normal.map(x=>x/len))}return out}
const finRigD12=Array.from({length:16},(_,i)=>{let a=.32*Math.sin(i*Math.PI/8);return {fin:buffer(skinFinD12(marineRawD12.fin,a)),ribs:buffer(skinFinD12(marineRawD12.ribs,a))}});
window.finRigStatusD12=()=>({joints:2,poses:finRigD12.length,motion:JSON.stringify(finRigD12[0].fin.v)!==JSON.stringify(finRigD12[4].fin.v),finite:finRigD12.every(p=>Object.values(p).every(m=>m.v.every(Number.isFinite)))});
window.marineGeometryD12=()=>Object.fromEntries(Object.entries(marineD12).map(([k,m])=>[k,{tri:m.count/3,valid:m.v.length%18===0&&m.v.every(Number.isFinite)}]));
// D13 original educational geometry, not identification grade. No source mesh impersonation.
function buildBioD13(){const o={starBody:[],starSpine:[],leaf:[],vein:[],floatBody:[],floatCrest:[],catBody:[],catStripe:[],catBarbel:[]};
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=v=>{let n=Math.hypot(...v);return v.map(x=>x/(n||1))};
function tri(g,a,b,c){let n=cr(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-8)return;for(let v of [a,b,c])g.push(...v,...n.map(x=>x/l))}function quad(g,a,b,c,d){tri(g,a,b,c);tri(g,a,c,d)}
function tube(g,points,radii,k=8){let rings=points.map((p,i)=>{let t=un(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)])),u=un(cr(t,Math.abs(t[1])>.92?[1,0,0]:[0,1,0])),v=cr(t,u);return Array.from({length:k},(_,j)=>{let a=2*Math.PI*j/k;return p.map((x,m)=>x+radii[i]*(u[m]*Math.cos(a)+v[m]*Math.sin(a)))})});for(let i=0;i<rings.length-1;i++)for(let j=0;j<k;j++)quad(g,rings[i][j],rings[i][(j+1)%k],rings[i+1][(j+1)%k],rings[i+1][j]);}
// Twelve arms, tapered, with independent spine geometry along the arms and disc.
const N=96,rings=[];for(let i=0;i<=8;i++){let q=i/8;rings.push(Array.from({length:N},(_,j)=>{let a=j*2*Math.PI/N,R=.18+.43*Math.pow(Math.max(0,Math.cos(a*12)),2.5),r=q*R;return [Math.cos(a)*r,.045+.10*(1-q*q)+.015*Math.cos(a*12)*q,Math.sin(a)*r]}))}for(let i=0;i<8;i++)for(let j=0;j<N;j++)quad(o.starBody,rings[i][j],rings[i][(j+1)%N],rings[i+1][(j+1)%N],rings[i+1][j]);for(let j=0;j<N;j++){let a=rings[8][j],b=rings[8][(j+1)%N],c=[a[0],.025,a[2]],d=[b[0],.025,b[2]];quad(o.starBody,a,b,d,c);tri(o.starBody,[0,.025,0],c,d)}for(let i=0;i<12;i++){let a=i*Math.PI/6;for(let j=0;j<6;j++)for(let k=-1;k<=1;k++){let r=.16+j*.071,ang=a+k*.055,x=Math.cos(ang)*r,z=Math.sin(ang)*r,y=.065+.07*(1-j/6);tube(o.starSpine,[[x,y,z],[x*1.06,y+.045,z*1.06],[x*1.08,y+.085,z*1.08]],[.018,.010,.001],5)}}for(let i=0;i<24;i++){let a=i*2.399,r=.14*Math.sqrt((i+.5)/24);tube(o.starSpine,[[Math.cos(a)*r,.137,Math.sin(a)*r],[Math.cos(a)*r,.211,Math.sin(a)*r]],[.016,.001],5)}
// Heart/sagittate leaf, raised midrib, curved surface. One reusable leaf + veins.
const P=(q,u)=>{let w=.29*Math.pow(Math.sin(Math.PI*q),.66),x=u*w,z=.58*q-.14*(1-q)*Math.abs(u),y=.12*Math.sin(q*Math.PI)+.045*u*u-.045*q*q;return [x,y,z]};for(let i=0;i<24;i++)for(let j=0;j<16;j++)quad(o.leaf,P(i/24,-1+j/8),P((i+1)/24,-1+j/8),P((i+1)/24,-1+(j+1)/8),P(i/24,-1+(j+1)/8));let mid=Array.from({length:17},(_,i)=>{let p=P(i/16,0);p[1]+=.005;return p});tube(o.vein,mid,mid.map((_,i)=>.009-.006*i/16),6);for(let i=2;i<12;i+=2)for(let k of [-1,1]){let q=i/14,pts=Array.from({length:6},(_,j)=>{let p=P(Math.min(.99,q+.11*j/5),k*j/5);p[1]+=.006;return p});tube(o.vein,pts,pts.map((_,j)=>.005-.003*j/5),5)}
// Physalia float and folded sail: geometry, not a transparent physically accurate specimen.
let f=[];for(let i=0;i<=24;i++){let q=i/24,x=-.46+q*.92,r=Math.pow(Math.sin(Math.PI*q),.68);f.push(Array.from({length:20},(_,j)=>{let a=j*Math.PI/10;return [x,.36+.115*r*Math.cos(a),.15*r*Math.sin(a)]}))}for(let i=0;i<24;i++)for(let j=0;j<20;j++)quad(o.floatBody,f[i][j],f[i][(j+1)%20],f[i+1][(j+1)%20],f[i+1][j]);for(let i=0;i<28;i++){let pt=(q,h)=>[-.43+.86*q,.44+h*(.16*Math.pow(Math.sin(Math.PI*q),.7)),.018*Math.sin(q*30)*h];quad(o.floatCrest,pt(i/28,0),pt((i+1)/28,0),pt((i+1)/28,1),pt(i/28,1))}
// Eel catfish: elongated body taper and longitudinal stripes, four pairs of barbels.
let R=[];for(let i=0;i<=40;i++){let q=i/40,x=-.60+q*1.10,r=(.018+.15*Math.pow(Math.sin(Math.PI*q),.72))*(.38+.62*q);R.push(Array.from({length:24},(_,j)=>{let a=j*2*Math.PI/24;return [x,.22+r*.8*Math.cos(a),r*Math.sin(a)]}))}for(let i=0;i<40;i++)for(let j=0;j<24;j++)quad([5,6,17,18].includes(j)?o.catStripe:o.catBody,R[i][j],R[i][(j+1)%24],R[i+1][(j+1)%24],R[i+1][j]);for(let k of [-1,1])for(let i=0;i<4;i++){let a=.045*i; tube(o.catBarbel,[[.43,.20+a*.35,k*.055],[.53,.17-a*.45,k*(.10+a)],[.65,.12-a*.65,k*(.14+a)]],[.008,.006,.002],6)}return o;}
const rawBioD13=buildBioD13(),bioD13=Object.fromEntries(Object.entries(rawBioD13).map(([k,v])=>[k,buffer(v)]));
window.bioStatusD13=()=>Object.fromEntries(Object.entries(rawBioD13).map(([k,v])=>[k,{tri:v.length/18,finite:v.every(Number.isFinite),normal:v.every((x,i)=>i%6!==3||Math.abs(Math.hypot(x,v[i+1],v[i+2])-1)<1e-5)}]));

function detailed015D(e,t,x=e.x,z=e.z,y=0){const type=modelTypes[e.id],mv=motionV27C(e,t),p=(a,b,c)=>[x+(mv.ca*a-mv.sa*c)*mv.s,y+mv.bob+b*mv.s,z+(mv.sa*a+mv.ca*c)*mv.s],E=(a,b,c,w,h,d,col,r=unit)=>mesh(B,...p(a,b,c),w,h,d,col,r),Q=(a,b,c,w,h,d,col,r=unit)=>mesh(C,...p(a,b,c),w,h,d,col,r),L=(a,b,r,col,r2=r)=>limb(p(...a),p(...b),r,col,r2),M=(m,a,b,c,w,h,d,col,r=unit)=>mesh(m,...p(a,b,c),w,h,d,col,r),wave=Math.sin(t*.004+e.x),gait=gaitD28E(e,t);
 const dark='#25353b';
 // D6: high-quality near-camera textured models. Preserve animated D5 and Canvas fallback.
 if(!previewMode&&gl&&S.quality==='high'&&Object.hasOwn(wildData015D6,e.id)&&Math.hypot(x-S.x,z-S.z)<6){const key='wild-'+e.id;if(wildTries015D6===0&&(wildTries015D6=1)&&ensureWildD14(key)){const lift=e.id==='jelly'?.10+.04*Math.sin(t*.003):e.id==='lion'?.10+.035*Math.sin(t*.002):0,angle=(e.id==='octo'?.12*Math.sin(t*.0015):e.id==='lion'?.20*Math.sin(t*.0012):0)+motionAngle27C(e.id,t);if(drawScan015D4(key,x,y+lift,z,e.id==='jelly'?1.0:e.id==='octo'?1.1:e.id==='cone'?.48:e.id==='ok_canetoad'?.42:e.id==='jp_flyagaric'?.43:e.id==='puffer'?.62:e.id==='d17_hornet'?.28:e.id==='seasnake'?.85:e.id==='star'?.62:e.id.startsWith('d20_')?.55:['jp_lilyvalley','jp_digitalis'].includes(e.id)?.72:.95,angle))return;}}
 if(type==='centipede'){for(let i=0;i<14;i++){let z=-.45+i*.064,x=Math.sin(i*.4+wave)*.055;E(x,.085,z,.12,.10,.09,'#78513b');for(let k of [-1,1]){const stride=gait.step(i+(k>0?1:0));L([x+k*.045,.08,z],[x+k*.11,.04+.012*Math.max(0,stride),z-.03],.012,'#b48655');L([x+k*.11,.04+.012*Math.max(0,stride),z-.03],[x+k*.16,.018+.022*Math.max(0,stride),z-.055+.025*stride],.009,'#b48655')}}E(0,.10,.48,.13,.12,.12,'#8a452b');for(let k of [-1,1])L([k*.035,.12,.52],[k*.13,.15,.66],.009,'#8a452b');return}
 if(type==='hornet'){E(0,.20,-.12,.20,.20,.38,'#b57923');for(let j=0;j<3;j++)E(0,.20,-.24+j*.11,.20,.20,.042,'#333128');E(0,.20,.12,.19,.19,.19,'#34322d');E(0,.21,.27,.19,.16,.17,'#c98b33');for(let k of [-1,1]){E(k*.16,.28+.022*gait.activity*Math.sin(t*.035),.02,.30,.025,.25,'#b4b5a1',rotY(k*(.5+.20*gait.activity*Math.sin(t*.035))));E(k*.065,.24,.30,.057,.058,.05,'#34312a');for(let i=0;i<3;i++)L([k*.07,.17,.12-i*.06],[k*.19,.035,.17-i*.085],.014,'#3b3026');L([k*.05,.26,.30],[k*.14,.33,.44],.012,'#3b3026')}return}


 if(type==='foodfish'){E(0,.24,0,.67,.35,.25,e.id==='ok_parrotfish'?'#456e8a':'#b4a25e');E(.29,.25,0,.18,.21,.22,'#8b9e8e');Q(-.39,.25,0,.19,.21,.05,'#60746e');for(let k of [-1,1])E(.30,.31,k*.10,.045,.045,.045,dark);return}



 if(type==='toad'){E(0,.24,0,.57,.41,.48,'#80744d');E(.18,.34,0,.30,.25,.40,'#827754');for(let k of [-1,1]){E(.20,.43,k*.14,.075,.075,.075,'#b6a26d');E(.23,.45,k*.15,.04,.04,.04,dark);E(-.12,.12,k*.23,.32,.19,.24,'#726647');L([.14,.2,k*.15],[.23,.04,k*.29],.045,'#776d47')}return}
 if((S.quality!=='low'||previewMode)&&e.id==='star'){M(bioD13.starBody,0,.015,0,1,1,1,'#80664c');M(bioD13.starSpine,0,.015,0,1,1,1,'#947d55');return}
 if((S.quality!=='low'||previewMode)&&e.id==='alocasia'){for(let i=0;i<5;i++){let a=i*2.399,hh=.48+.13*Math.sin(i*2),r=.10+.04*(i%2),xx=Math.sin(a)*r,zz=Math.cos(a)*r;L([0,.02,0],[xx,hh,zz],.025,'#608b43',.018);let R=rotY(a+.10*wave);M(bioD13.leaf,xx,hh,zz,1,1,1,'#3f7540',R);M(bioD13.vein,xx,hh,zz,1,1,1,'#8aa65a',R)}return}
 if((S.quality!=='low'||previewMode)&&e.id==='physalia'){M(bioD13.floatBody,0,0,0,1,1,1,'#7d9bbf');M(bioD13.floatCrest,0,0,0,1,1,1,'#b8a0cc');for(let i=0;i<8;i++){let a=-.33+i*.087,x=a,z=.03*Math.sin(i);L([x,.28,z],[x+.055*wave,.14,z+.04*Math.sin(t*.004+i)],.009,'#846ca8',.006);L([x+.055*wave,.14,z+.04*Math.sin(t*.004+i)],[x+.10*Math.sin(t*.003+i),.035,z+.075],.006,'#a68ec2',.003)}return}
 if((S.quality!=='low'||previewMode)&&e.id==='catfish'){let b=.035*wave,R=rotY(.06*wave);M(bioD13.catBody,0,b,0,1,1,1,'#534c42',R);M(bioD13.catStripe,0,b,0,1,1,1,'#d1c5a2',R);M(bioD13.catBarbel,0,b,0,1,1,1,'#b4a590',R);for(let k of [-1,1]){E(.37,.29+b,k*.094,.038,.042,.035,'#231e1a');L([.10,.32+b,k*.01],[.03,.51+b,k*.02],.024,'#827568',.008)}return}

 if((S.quality!=='low'||previewMode)&&e.id==='urchin'){E(0,.18,0,.36,.32,.36,'#30223a');M(marineD12.urchin,0,.18,0,1,1,1,'#473047',rotY(.25));return}
 if((S.quality!=='low'||previewMode)&&e.id==='cone'){M(marineD12.cone,0,.02,0,1,1,1,'#c3a17c',rotY(.2));for(let j=0;j<5;j++)for(let k=0;k<7;k++){let a=k*6.28/7+j*.8,r=.20*(1-j*.14);E(Math.cos(a)*r,.12+j*.062,Math.sin(a)*r,.044,.028,.044,'#78513b')}return}

 if(e.id==='habu'&&(S.quality!=='low'||previewMode)){const f=habu11[Math.floor(t/115)%habu11.length],head=f.head,angle=-Math.atan2(head[2]-f.neck[2],head[0]-f.neck[0]),R=rotY(angle),local=(a,b,c)=>spin([a,b,c],angle).map((v,i)=>v+head[i]);for(let i=0;i<3;i++)M(f.groups[i],0,0,0,1,1,1,['#bca46b','#4d4133','#d2c19a'][i]);M(anatomy11.habuHead,...head,1,1,1,'#9c8557',R);for(let k of [-1,1]){let a=local(.062,.032,k*.073);E(...a,.040,.041,.032,'#bd9650',R);E(...local(.065,.033,k*.086),.012,.031,.012,'#1e211a',R);E(...local(.112,.014,k*.054),.015,.012,.012,'#463d30',R);L(local(.004,-.025,k*.087),local(.145,-.020,k*.036),.007,'#534536')}realismDraws11.habu++;return;}


 if((S.quality==='high'||previewMode)&&e.id==='octo'){let f=wild015D5.octo[Math.floor(t/100)%16];E(0,.38,0,.38,.39,.34,'#b8a36a');M(f.arms,0,0,0,1,1,1,'#b8a36a');M(f.spots,0,0,0,1,1,1,'#3476a5');for(let k of [-1,1])E(k*.125,.40,.12,.061,.062,.06,dark);for(let i=0;i<8;i++){let a=i*Math.PI/4;E(Math.cos(a)*.145,.47,Math.sin(a)*.13,.073,.022,.073,'#2b6087');E(Math.cos(a)*.145,.482,Math.sin(a)*.13,.038,.016,.038,'#b8a36a')}return}
 if((S.quality==='high'||previewMode)&&e.id==='jelly'){let f=wild015D5.jelly[Math.floor(t/100)%16];M(f.bell,0,0,0,1,1,1,'#a7cbd5');M(f.tentacles,0,0,0,1,1,1,'#c0b8cf');return}
 if((S.quality==='high'||previewMode)&&e.id==='stone'){M(wild015D5.stone,0,0,0,1,1,1,'#85766a');M(wild015D5.spines,0,0,0,1,1,1,'#75675a');for(let k of [-1,1]){E(.32,.35,k*.14,.09,.064,.067,'#9c8c75');E(.34,.37,k*.16,.032,.031,.025,dark);E(.09,.13,k*.23,.36,.075,.24,'#75675e',rotY(k*.3))}E(.43,.22,0,.11,.045,.22,'#554c43');return}
 if(type==='spider'||type==='ant'){let spider=type==='spider',col=spider?'#25292d':'#5e4231';E(0,.17,0,.23,.23,.29,col);E(0,.13,.21,.16,.15,.18,col);if(spider)E(0,.28,-.025,.055,.02,.12,'#c24b43');else E(0,.13,.40,.16,.14,.15,col);for(let k of [-1,1])for(let i=0;i<(spider?4:3);i++){let zz=-.12+i*.11;L([k*.06,.15,zz],[k*.22,.23,zz+.04],.022,col);L([k*.22,.23,zz+.04],[k*.34,.02+.035*Math.max(0,gait.step(i+(k>0?1:0))),zz+.10+gait.step(i+(k>0?1:0))*.045],.018,col)}if(!spider)for(let k of [-1,1])L([k*.04,.20,.43],[k*.16,.25,.57],.018,col);return}
 if(type==='frog'){E(0,.21,0,.38,.28,.43,'#a65038');E(0,.29,.18,.32,.21,.24,'#bd7a44');for(let k of [-1,1]){E(k*.12,.37,.22,.07,.08,.07,dark);L([k*.12,.15,-.12],[k*.27,.09,-.17],.07,'#354d45');L([k*.27,.09,-.17],[k*.20,.04,.07],.043,'#354d45');L([k*.12,.15,.15],[k*.23,.04,.27],.035,'#354d45')}return}
 if(type==='elapid'){let col=e.id==='au_tiger'?'#817553':'#b18a59';for(let i=0;i<15;i++){let a=-.6+i*.085,b=Math.sin(i*.48+wave)*.15;E(a,.095,b,.15,.12,.13,e.id==='au_tiger'&&i%3===0?'#514e42':col)}E(.68,.11,Math.sin(14*.48+wave)*.15,.18,.13,.14,col);return}
 if(type==='coral'||type==='algae'){let col=type==='algae'?'#587d51':'#c79f75';for(let i=0;i<7;i++){let a=i*2.4,h=type==='algae'?.10:.34+(i%3)*.12;L([Math.sin(a)*.12,.04,Math.cos(a)*.12],[Math.sin(a)*.37,h,Math.cos(a)*.37],.075,col);E(Math.sin(a)*.37,h,Math.cos(a)*.37,.18,.13,.18,col)}return}
 if(type==='worm'){for(let i=0;i<10;i++){let a=(i-5)*.085,b=Math.sin(i*.7+wave)*.08;E(a,.16,b,.13,.17,.19,'#a18169');for(let k of [-1,1])L([a,.15,b],[a,.22,b+k*.16],.025,'#d9bc98')}return}
 if(type==='puffer'){E(0,.31,0,.67,.58,.55,'#c2b899');E(.32,.35,0,.19,.17,.24,'#d1c5a9');for(let k of [-1,1])E(.23,.44,k*.19,.07,.08,.07,dark);Q(-.39,.31,0,.20,.23,.06,'#a3967d');return}
 if(type==='shell'){E(0,.17,0,.66,.28,.58,'#c7b195');for(let i=0;i<7;i++)L([0,.24,0],[Math.sin(i*.45)*.3,.12,Math.cos(i*.45)*.25],.03,'#8b796a');return}
 if(type==='food'){E(0,.17,0,.65,.32,.43,e.id==='gourd'?'#71905f':e.id==='soap'?'#b3ced0':'#b09a72');return}

 if(type==='viper'||type==='sea-snake'){let sea=type==='sea-snake',phase=Math.floor(t/60)%snakePoseCount015D,[a,b,h,neck,tail,tailNext]=snakes[+sea][phase],color=sea?'#d4d6a9':e.id==='hime'?'#99704e':'#b49a63',band=sea?'#30475a':'#5e4b36';M(a,0,.11,0,1,1,1,color);M(b,0,.11,0,1,1,1,band);let angle=-Math.atan2(h[2]-neck[2],h[0]-neck[0]),R=rotY(angle);M(detail015D2.head,h[0],.11+h[1],h[2],1,1,sea?.70:1,color,R);for(let k of [-1,1]){let eye=spin([.064,.039,k*(sea?.051:.083)],angle);E(h[0]+eye[0],.11+h[1]+eye[1],h[2]+eye[2],.037,.037,.032,'#c7a365');E(h[0]+eye[0]+.002,.11+h[1]+eye[1],h[2]+eye[2]+k*.012,.012,.026,.012,dark)}if(sea)M(detail015D2.tail,tail[0],.11+tail[1],tail[2],.65,.75,1,band,rotY(-Math.atan2(tailNext[2]-tail[2],tailNext[0]-tail[0])));return}
 if(type==='octopus'){E(0,.47,0,.48,.52,.42,'#b8a56c');for(let i=0;i<8;i++){let a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a);let A=[c*.13,.28,s*.13],B=[c*.33,.14,s*.33],C=[c*.49,.12+wave*.05,s*.49];L(A,B,.115,'#b8a56c');L(B,C,.085,'#9c8859');E(B[0],B[1]+.05,B[2],.12,.045,.12,'#386b9c');E(B[0],B[1]+.073,B[2],.063,.018,.063,'#b8a56c')}for(let k of [-1,1])E(k*.14,.51,.17,.085,.08,.075,dark);for(let i=0;i<5;i++){let a=i*1.26;E(Math.cos(a)*.2,.47+Math.sin(a)*.11,.15,.13,.07,.08,'#3d7eb0');E(Math.cos(a)*.2,.47+Math.sin(a)*.11,.18,.065,.035,.04,'#b8a56c')}return}
 if(type==='box-jelly'||type==='float'){let pulse=type==='float'?0:Math.sin(t*.0032+e.x),b=.56+wave*.055;M(BELL,0,b,0,.95-pulse*.065,type==='float'?.36:.78+pulse*.08,.95-pulse*.065,e.id==='physalia'?'#687fc5':e.id==='velella'?'#477cab':'#a8c8dc');if(type==='float')E(0,b+.26,0,.13,.50,.60,'#c0a7d9',rotY(.2));for(let i=0;i<(type==='box-jelly'?4:6);i++){let a=i*2*Math.PI/(type==='box-jelly'?4:6)+.7,c=Math.cos(a),s=Math.sin(a);let A=[c*.33,b-.14,s*.33],B=[c*.35+Math.sin(t*.003+i*.7)*.055,b-.40,s*.35],C=[c*.28+Math.sin(t*.003+i*.7-.8)*.10,b-.63,s*.28+Math.cos(t*.003+i*.7-.8)*.055];L(A,B,.037,'#b8afcf');L(B,C,.028,'#d3c9df')}return}
 if(['stonefish','lionfish','catfish'].includes(type)){let b=.30+wave*.06,co=type==='lionfish'?'#ac5d42':type==='stonefish'?'#83766b':'#60564f';E(0,b,0,.77,.38,.33,co);E(.27,b+.04,0,.34,.33,.30,co);M(CAP,-.46,b,0,.33,.43,.14,co,rotY(.2+wave*.35));for(let k of [-1,1]){E(.36,b+.1,k*.135,.064,.065,.045,'#e8d0a0');E(.38,b+.1,k*.153,.03,.04,.03,dark)}if(type==='lionfish'){if(S.quality!=='low'||previewMode){for(const k of [-1,1]){const R=rotY(k*(1.05+wave*.22));let pose=finRigD12[Math.floor(t/85)%16];M(pose.fin,.08,b,k*.10,.9,1,.9,'#b46d52',R);M(pose.ribs,.08,b+.012,k*.10,.9,1,.9,'#f1d2ab',R)}}for(let i=0;i<7;i++){let a=-.28+i*.088;L([a,b+.1,0],[a-.07,b+.49+Math.sin(i)*.06,0],.04,'#e9c6a2');for(let k of [-1,1])L([a,b,k*.08],[a-.09,b+.14,k*(.28+i*.035)],.048,i%2?'#dca676':'#a65e43')}for(let i=0;i<4;i++)E(-.23+i*.13,b,0,.07,.37,.34,'#e0ba91')}else if(type==='catfish'){for(let k of [-1,1])for(let i=0;i<3;i++)L([.38,b-.05,k*.07],[.58,b-.10-i*.04,k*(.13+i*.045)],.022,'#9b8774');L([-.05,b+.12,0],[-.14,b+.38,0],.045,'#7b6f61')}else for(let i=0;i<7;i++)E(-.30+i*.10,b+.16,Math.sin(i)*.09,.14,.14,.15,i%2?'#a1927d':'#6f6257');return}
 if(type==='starfish'||type==='urchin'||type==='anemone'){let co=type==='starfish'?'#a46b61':type==='anemone'?'#c4928a':e.id==='flowerurchin'?'#d5bba5':'#36334e',n=type==='starfish'?12:type==='anemone'?14:18;E(0,.16,0,.48,.31,.48,co);for(let i=0;i<n;i++){let a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);let A=[c*.13,.19,s*.13],B=[c*(type==='starfish'?.48:.29),type==='anemone'?.48:.24,s*(type==='starfish'?.48:.29)];L(A,B,type==='starfish'?.14:.045,co);if(type==='starfish'){L([B[0]*.8,.23,B[2]*.8],[B[0],.35,B[2]],.035,'#e0b49c')}else if(type==='urchin'){L(B,[c*.48,.38+(i%3)*.08,s*.48],.032,co);if(e.id==='flowerurchin')E(...B,.115,.10,.115,'#b59b99')}else E(...B,.10,.12,.10,'#e4bc9c')}return}
 if(type==='cone'){M(SHELL,0,.25,0,.67,.53,.50,'#d4b894',rotY(.2));for(let i=0;i<7;i++){let a=i*2.4;E(Math.cos(a)*.22,.27+(i%3)*.065,Math.sin(a)*.17,.10,.045,.08,'#89674e')}return}
 if(e.id==='jp_flyagaric'){L([0,.02,0],[0,.52,0],.105,'#efe2c9',.075);E(0,.10,0,.23,.20,.22,'#e7d6be');E(0,.37,0,.27,.045,.24,'#eee6d7');M(CAP,0,.51,0,.69,.36,.69,'#bc3425');E(0,.49,0,.57,.07,.57,'#dfcdb3');for(let i=0;i<20;i++){let a=i*2.399963,r=.05+.23*Math.sqrt(i/19),yy=.51+.36*(r<.1725?.38-(r/.1725)*.08:.30-((r-.1725)/.1587)*.25)+.004;E(Math.cos(a)*r,yy,Math.sin(a)*r,.047+(i%3)*.008,.023,.043,'#ece1d1')}return}
 if(e.id==='jp_scopolia'){for(let i=0;i<3;i++){let a=i*2.15,c=Math.cos(a),s=Math.sin(a),x0=c*.15,z0=s*.15,h0=.60-i*.07;L([0,.03,0],[x0,h0,z0],.035,'#4a6a3b');for(let j=0;j<3;j++){let a2=a+j*2.1,xx=x0+Math.cos(a2)*.17,zz=z0+Math.sin(a2)*.17,yy=h0-.12*j;L([x0,yy,z0],[xx,yy,zz],.016,'#647c43');E(xx,yy,zz,.30,.045,.14,'#527845',rotY(-a2))}L([x0,h0,z0],[x0+c*.13,h0-.10,z0+s*.13],.018,'#657946');M(BELL,x0+c*.13,h0-.17,z0+s*.13,.14,.20,.14,'#76544e');}return}
 if(type==='mushroom'){let co=e.id==='mush2'?'#a58257':e.id==='mush3'?'#aa8d7b':'#b46a52';for(let i=0;i<3;i++){let a=[-.25,.17,.33][i],b=[-.08,.13,-.16][i],h=[.40,.27,.19][i];L([a,0,b],[a,h,b],.12,'#e5d5bd');M(CAP,a,h,b,h*1.8,h*.73,h*1.8,co);E(a,h-.09,b,h*1.34,.07,h*1.34,'#d5bc9c')}return}
 if(type==='plant'){let co=e.id==='gloriosa'?'#d16956':e.id==='colchicum'?'#d8a5da':'#f0e6b2',leaf=e.id==='alocasia'?'#4b8353':'#598451';for(let i=0;i<5;i++){let a=i*1.26,c=Math.cos(a),s=Math.sin(a),h=.30+(i%3)*.10;L([0,.03,0],[c*.23,h,s*.23],.045,'#467348');E(c*.23,h,s*.23,e.id==='alocasia'?.47:.23,.075,e.id==='alocasia'?.36:.17,leaf,rotY(-a))}if(['flower','gloriosa','colchicum','snowflake'].includes(e.id)){L([0,.05,0],[0,.67,0],.055,'#557b4d');for(let i=0;i<6;i++){let a=i*Math.PI/3;E(Math.cos(a)*.13,.68,Math.sin(a)*.13,.20,.10,.13,co,rotY(-a))}E(0,.70,0,.13,.09,.13,'#d6a23c')}return}
 if(type==='crab'){E(0,.25,0,.55,.32,.47,'#87665f');for(let k of [-1,1]){for(let i=0;i<4;i++){let a=-.23+i*.13;L([k*.19,.23,a],[k*.38,.28,a-.07],.095,'#846359');L([k*.38,.28,a-.07],[k*.48,.06,a-.12],.075,'#67544e')}L([k*.19,.27,.17],[k*.34,.27,.34],.13,'#9d7664');E(k*.36,.26,.42,.23,.21,.26,'#9d7664');E(k*.14,.39,.16,.055,.06,.06,dark)}return}
 if(type==='bottle'){Q(0,.26,0,.37,.50,.24,'#b6d0b4');Q(0,.54,0,.19,.10,.18,'#b2a0d3');Q(0,.25,.128,.29,.22,.025,'#e9e1bd');Q(0,.25,.145,.13,.06,.016,'#796992');return}
 if(type==='medicine'){Q(0,.22,0,.44,.40,.32,'#d9dedb');Q(0,.44,0,.46,.12,.33,'#629086');Q(0,.23,.17,.32,.18,.025,'#eee6cd');return}
 if(type==='battery'){M(T,0,.10,0,.57,.13,.57,'#b0babd');E(0,.174,0,.47,.055,.47,'#d7dfe1');Q(0,.204,0,.19,.012,.035,'#5c6c72');Q(0,.205,0,.035,.012,.19,'#5c6c72');return}
}
/* D29-A: fixed segment lengths, smooth symmetric underwater pull and flutter kick. */
function swimPoseD29A(t,k,active){
 /* D29-E: offset the two arms by half a cycle so the stroke alternates like a real crawl. */
 const cycle=((t+(k<0?800:0))%1600+1600)%1600/1600;
 const key=[[0,.03,.08,.12,.03],[.25,.85,.15,.95,.10],[.55,1.85,.45,2.35,.50],[.78,1.05,.48,.40,.65],[1,.03,.08,.12,.03]];
 let i=0;while(i<key.length-2&&cycle>key[i+1][0])i++;const a=key[i],b=key[i+1];let u=(cycle-a[0])/(b[0]-a[0]);u=u*u*(3-2*u);
 const v=a.slice(1).map((x,j)=>x+(b[j+1]-x)*u);
 if(!active){v[0]=1.6;v[1]=.10;v[2]=1.8;v[3]=.15}
 const point=(p,l,angle,tilt)=>[p[0]+k*l*Math.sin(angle)*Math.cos(tilt),p[1]+l*Math.cos(angle)*Math.cos(tilt),p[2]+l*Math.sin(tilt)];
 const shoulder=[k*.21,.92,0],elbow=point(shoulder,.235,v[0],v[1]),hand=point(elbow,.225,v[2],v[3]);
 const hip=[k*.105,.51,0],kick=Math.sin(t*2*Math.PI/(active?700:1900))*k*(active?.35:.045),knee=[hip[0],hip[1]-.23*Math.cos(kick),hip[2]+.23*Math.sin(kick)],bend=kick*.7+.15,foot=[knee[0],knee[1]-.22*Math.cos(bend),knee[2]+.22*Math.sin(bend)];
 return {elbow,hand,knee,foot};
}
function human(t,{x,y,z,heading=0,doctor=false,walking=false,swimming=false,skin='#dbad86',shirt='#e8ae5d',hat='#686b49',boots=false,suit=false,fieldScale=1}){const priorD26=humanTransformD26;humanTransformD26=fieldScale===1?null:[x,y,z,fieldScale];try{let step=walking&&!swimming?Math.sin(t*.012):0,bob=swimming?Math.sin(t*.004)*.018:walking?Math.abs(step)*.025:Math.sin(t*.002)*.012;const rollE=swimming&&!doctor?Math.sin(t*.0039)*.13:0;let P=(a,b,c)=>{let q0=swimming?[a,.35-c,b-.60]:[a,b,c];if(rollE){const cr=Math.cos(rollE),sr=Math.sin(rollE);q0=[q0[0]*cr-q0[1]*sr,q0[0]*sr+q0[1]*cr,q0[2]]}let q=spin(q0,heading);return [x+q[0],y+q[1]+bob,z+q[2]]},R=rotY(heading),shapeR=swimming?[...R.slice(0,3),...R.slice(6,9),...R.slice(3,6).map(v=>-v)]:R,E=(a,b,c,w,h,d,col)=>mesh(B,...P(a,b,c),w,h,d,col,shapeR),Q=(a,b,c,w,h,d,col)=>mesh(C,...P(a,b,c),w,h,d,col,shapeR),L=(a,b,r,c)=>limb(P(...a),P(...b),r,c),pants=doctor?'#354950':suit?'#385a73':'#465b66',top=doctor?'#e8eee7':suit?'#46768a':shirt;
 const detail=S.quality!=='low'||previewMode,part=(m,c)=>mesh(m,...P(0,0,0),1,1,1,c,shapeR),joint=(a,b,r,c)=>{if(!detail){L(a,b,r,c);return}let A=P(...a),B=P(...b),len=Math.hypot(...B.map((v,i)=>v-A[i]));if(len>.001)mesh(anatomy11.limb,...A,r,len,r,c,orient(A,B))};if(detail){part(anatomy11.torso,top);part(anatomy11.head,skin);realismDraws11.human++}else{E(0,.77,0,.46,.54,.30,top);E(0,1.19,0,.34,.39,.32,skin)}E(0,.53,0,.36,.23,.29,pants);L([0,.99,0],[0,1.12,0],.14,skin);E(0,1.17,.145,.068,.085,.065,skin);if(detail){E(0,1.105,.126,.083,.017,.022,'#89634f');for(let k of [-1,1])E(k*.063,1.247,.133,.068,.013,.019,'#55473b');} for(let k of [-1,1]){E(k*.171,1.20,0,.063,.09,.065,skin);E(k*.07,1.22,.145,.045,.035,.03,'#293a3e');let swing=step*k*.18,lift=walking?Math.max(0,step*k)*.075:0;let hip=[k*.105,.51,0],knee=[k*.12,.28+lift*.5,swing*.80],foot=[k*.13,.08+lift,swing*.95];const strokeD29A=swimming?swimPoseD29A(t,k,walking):null;if(strokeD29A){knee=strokeD29A.knee;foot=strokeD29A.foot;}joint(hip,knee,.19,pants);joint(knee,foot,.15,pants);E(foot[0],foot[1]-.02,foot[2]+.06,.17,boots?.15:.12,.26,boots?'#88704f':'#34454b');if(detail)E(foot[0],foot[1]-.055,foot[2]+.065,.174,.035,.264,'#3f423c');let shoulder=[k*.21,.92,0],elbow=[k*.28,.70,-swing],hand=[k*.29,.53,-swing*1.6+(doctor&&k===1?.11:0)];if(strokeD29A){elbow=strokeD29A.elbow;hand=strokeD29A.hand;}joint(shoulder,elbow,.16,top);joint(elbow,hand,.12,doctor||suit?top:skin);E(...hand,.10,.125,.09,skin)}
 if(doctor){E(0,1.32,-.025,.37,.20,.33,'#e6e5dc');for(let k of [-1,1]){E(k*.14,1.25,-.075,.11,.22,.25,'#d9dedb');Q(k*.073,1.22,.165,.10,.068,.02,'#34484b');Q(k*.073,1.22,.18,.073,.048,.012,'#9db9b6')}Q(0,1.22,.18,.045,.018,.016,'#34484b');Q(0,.85,.156,.075,.21,.018,'#379978');Q(.14,.76,.15,.085,.07,.015,'#4c9e83');Q(0,.60,.16,.022,.26,.012,'#b6c6bb');}else{E(0,1.32,0,.37,.18,.34,hat);E(0,1.29,.02,.57,.058,.50,hat);if(detail)part(anatomy11.pack,'#52654c');else E(0,.79,-.21,.32,.40,.18,'#52654c');Q(0,.79,-.315,.20,.21,.035,'#88966e');Q(0,.74,-.338,.19,.035,.02,'#b4b78c');Q(0,.83,-.337,.07,.055,.025,'#d6c79b');for(let k of [-1,1])Q(k*.14,.80,.16,.045,.30,.03,'#52654c')}
}finally{humanTransformD26=priorD26}}
function doctorModel(t,x,z,y=0,heading=0,fieldScale=1){human(t,{x,y,z,heading,doctor:true,skin:'#e0ad83',fieldScale})}

function creature(e,t){if(e.research&&(!e.model||S.quality!=='high'||!gl||Math.hypot(e.x-S.x,e.z-S.z)>=6||!ensureWildD14('wild-'+e.model)||!scans015D4['wild-'+e.model]?.ready||wildDraws015D6>=1)){box(e.x,.34,e.z,.54,.68,.54,'#365e6a');box(e.x,.72,e.z,.66,.12,.66,'#d3d9ac');box(e.x,1.55,e.z,.12,.12,.12,'#8ee6ee');return}let y=S.zone==='museum'?.77:e.habitatD27?.mode==='exhibit'?.44:isSea(S.zone)?Ocean.creatureY(e):groundY27C(S.zone,e.x,e.z);detailed(e.research?{...e,id:e.model}:e,t,e.x,e.z,y);{const m=sightingMarkerD28D(e,t);box(e.x,1.55+y,e.z,m.size,m.size,m.size,m.color)}}
let heading=yaw+Math.PI,oldX=S.x,oldZ=S.z,oldZone=S.zone;
function avatar(t){let sea=isSea(S.zone),moving=oldZone===S.zone&&Math.hypot(S.x-oldX,S.z-oldZ)>.0001,y=sea?Ocean.height():groundY27C(S.zone,S.x,S.z);if(oldZone!==S.zone)heading=yaw+Math.PI;if(oldZone===S.zone&&move.size&&Math.hypot(S.x-oldX,S.z-oldZ)>.0001)heading=Math.atan2(S.x-oldX,S.z-oldZ);oldX=S.x;oldZ=S.z;oldZone=S.zone;human(t,{x:S.x,y,z:S.z,heading,walking:sea?moving:move.size>0,swimming:sea,skin:S.avatar.skin,shirt:S.avatar.color,hat:S.avatar.hat,boots:S.equipped.boots,suit:S.equipped.suit,fieldScale:humanScaleD26(S.zone)})}
let lastPreview=-1000,previewNode=null,previewAngle=.65,dragX=null;
// D7 independent inspection renderer, one model resident. No gameplay state writes.
let inspect7=null,inspectZoom7=1,inspectPitch7=.28,inspectDrag7=null;
function releaseInspect7(){if(!inspect7)return;const a=inspect7;for(const g of a.groups){a.gl.deleteBuffer(g.v);if(g.i)a.gl.deleteBuffer(g.i)}for(const t of a.tex)a.gl.deleteTexture(t);a.groups=[];a.tex=[];a.fitPoints14=[];a.fitKey14=null;a.cache11?.clear();a.id=null;a.ready=0;a.error=null;a.serial++;}
function inspection7(id){if(!inspect7){let c=document.createElement('canvas'),g=c.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});if(!g)return null;let pr=g.createProgram();for(const [type,src] of [[g.VERTEX_SHADER,GPU015B_VS],[g.FRAGMENT_SHADER,GPU015B_FS]]){let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));g.attachShader(pr,sh);g.deleteShader(sh)}g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));g.useProgram(pr);let u=Object.fromEntries(['vp','pos','sz','color','rotation','fogColor','fogRange','eye','rockMix','roughness','metallic','rockTex','windD','timeD','surfaceD','waterD','scan4','albedo4','normal4','orm4','landLight4','wildMotion6','alpha7'].map(n=>[n,g.getUniformLocation(pr,n)])),a=['p','n','uv4','tan4'].map(n=>g.getAttribLocation(pr,n));g.enable(g.DEPTH_TEST);g.uniform1i(u.rockTex,0);g.uniform1i(u.albedo4,1);g.uniform1i(u.normal4,2);g.uniform1i(u.orm4,3);let rock=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,rock);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);inspect7={c,gl:g,u,a,groups:[],tex:[],id:null,ready:0,error:null,serial:0,draws:0};}
 const a=inspect7,g=a.gl;if(a.id===id)return a;releaseInspect7();a.id=id;if(['habu','urchin','alocasia','physalia','catfish'].includes(id)){a.cache11=new Map();for(let i=0;i<3;i++){let tx=g.createTexture();a.tex.push(tx);g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,tx);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)}return a}const serial=a.serial,d=wildData015D6[id];for(const group of d.groups){let b=scanBytes015D4(group.v),v=new DataView(b.buffer),f=new Float32Array(group.vertices*12);for(let i=0;i<group.vertices;i++){let o=i*17,k=i*12;for(let j=0;j<3;j++){f[k+j]=v.getInt16(o+j*2,true)/32760;f[k+3+j]=v.getInt8(o+6+j)/127;f[k+8+j]=v.getInt8(o+9+j)/127}f[k+6]=v.getUint16(o+13,true)/65535;f[k+7]=v.getUint16(o+15,true)/65535;f[k+11]=v.getInt8(o+12)/127}let ib=scanBytes015D4(group.i),di=new DataView(ib.buffer),idx=new Uint16Array(ib.length/2);for(let i=0;i<idx.length;i++)idx[i]=di.getUint16(i*2,true);let vb=g.createBuffer(),eb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,f,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,eb);g.bufferData(g.ELEMENT_ARRAY_BUFFER,idx,g.STATIC_DRAW);a.groups.push({v:vb,i:eb,count:idx.length});a.fitPoints14.push(f)}d.maps.forEach((src,i)=>{let t=g.createTexture();a.tex[i]=t;let img=new Image();img.onload=()=>{if(a.serial!==serial)return;try{g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);if(g.getError()!==g.NO_ERROR)throw Error('texture upload');a.ready++}catch(e){a.error=String(e)}};img.onerror=()=>{if(a.serial===serial)a.error='texture decode'};img.src='data:'+(d.mime||'image/webp')+';base64,'+src});return a;
}
function drawHabuInspection11(node,t){let a;try{a=inspection7(node.dataset.model);if(!a||a.error)return false;const g=a.gl,u=a.u,c=a.c;let bounds=[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]],items=[];previewBounds10=bounds;previewQueue11=items;previewMode=true;try{detailed(entries.find(e=>e.id===node.dataset.model),t,0,0,0)}finally{previewQueue11=null;previewBounds10=null;previewMode=false}if(!items.length)return false;let center=bounds[0].map((v,i)=>(v+bounds[1][i])/2),radius=Math.hypot(...bounds[1].map((v,i)=>(v-bounds[0][i])/2)),aspect=node.width/node.height,dir=[Math.sin(previewAngle)*Math.cos(inspectPitch7),Math.sin(inspectPitch7),Math.cos(previewAngle)*Math.cos(inspectPitch7)],right=norm(cross([0,1,0],dir)),up=cross(dir,right),f=1/Math.tan(Math.PI/5.5),fit=.24;for(let i=0;i<8;i++){let q=[bounds[i&1][0]-center[0],bounds[(i>>1)&1][1]-center[1],bounds[(i>>2)&1][2]-center[2]];fit=Math.max(fit,dot(q,dir)+Math.max(Math.abs(dot(q,right))*f/aspect/.85,Math.abs(dot(q,up))*f/.85,.15))}let dist=fit/inspectZoom7,eye=center.map((v,i)=>v+dir[i]*dist);if(c.width!==node.width||c.height!==node.height){c.width=node.width;c.height=node.height}g.viewport(0,0,c.width,c.height);g.clearColor(32/255,58/255,64/255,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(u.vp,false,new Float32Array(camera(eye,center,aspect)));g.uniform3fv(u.eye,eye);g.uniform3f(u.fogColor,32/255,58/255,64/255);g.uniform2f(u.fogRange,10,30);for(const [k,v] of Object.entries({rockMix:0,metallic:0,windD:0,timeD:(t/1000)%4096,waterD:0,scan4:0,landLight4:0,wildMotion6:0,alpha7:1}))g.uniform1f(u[k],v);g.disableVertexAttribArray(a.a[2]);g.disableVertexAttribArray(a.a[3]);g.vertexAttrib2f(a.a[2],0,0);g.vertexAttrib4f(a.a[3],1,0,0,1);for(const q of items){let b=a.cache11.get(q.m);if(!b){b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(q.m.v),g.STATIC_DRAW);a.cache11.set(q.m,b);a.groups.push({v:b})}g.bindBuffer(g.ARRAY_BUFFER,b);for(const [i,n,o] of [[0,3,0],[1,3,12]]){g.enableVertexAttribArray(a.a[i]);g.vertexAttribPointer(a.a[i],n,g.FLOAT,false,24,o)}g.uniform3f(u.pos,q.x,q.y,q.z);g.uniform3f(u.sz,q.w,q.h,q.d);g.uniformMatrix3fv(u.rotation,false,q.R);g.uniform3fv(u.color,rgb(q.c));g.uniform1f(u.surfaceD,q.m.style015D||7);g.uniform1f(u.roughness,q.m.roughness015D3||.68);g.drawArrays(g.TRIANGLES,0,q.m.count)}if(g.getError()!==g.NO_ERROR)throw Error('habu inspection draw error');node.getContext('2d').drawImage(c,0,0);node.dataset.fit10=JSON.stringify({center,radius,dist});node.dataset.rendered='true';node.dataset.previewMode7='schematic';node.dataset.previewRenderer11='webgl';a.draws++;return true}catch(e){node.dataset.previewError=String(e);return false}}
function drawInspection7(node,t){let id=node.dataset.model;if(!Object.hasOwn(wildData015D6,id)){if(inspect7?.id)releaseInspect7();return false;}let a;try{a=inspection7(id)}catch(e){node.dataset.previewError=String(e);return false}if(!a||a.error||a.ready!==3){node.dataset.previewError=a?.error||'';return false}const g=a.gl,u=a.u,d=wildData015D6[id],c=a.c;if(c.width!==node.width||c.height!==node.height){c.width=node.width;c.height=node.height}g.viewport(0,0,c.width,c.height);g.clearColor(.045,.12,.15,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);const aim=d.span[1]*.50,aspect=c.width/c.height,dir=[Math.sin(previewAngle)*Math.cos(inspectPitch7),Math.sin(inspectPitch7),Math.cos(previewAngle)*Math.cos(inspectPitch7)],right=norm(cross([0,1,0],dir)),up=cross(dir,right),f=1/Math.tan(Math.PI/5.5);const fitKey=[previewAngle,inspectPitch7,aspect].join('/');if(a.fitKey14!==fitKey){let fit=.30;for(const points of a.fitPoints14||[])for(let i=0;i<points.length;i+=12){let x=points[i],y=points[i+1]-aim,z=points[i+2],depth=x*dir[0]+y*dir[1]+z*dir[2],horizontal=x*right[0]+y*right[1]+z*right[2],vertical=x*up[0]+y*up[1]+z*up[2];fit=Math.max(fit,depth+Math.max(Math.abs(horizontal)*f/aspect/.86,Math.abs(vertical)*f/.86,.15))}a.fit14=fit+.045;a.fitKey14=fitKey}const dist=a.fit14/inspectZoom7,eye=[dir[0]*dist,aim+dir[1]*dist,dir[2]*dist];g.uniformMatrix4fv(u.vp,false,new Float32Array(camera(eye,[0,aim,0],c.width/c.height)));g.uniform3fv(u.eye,eye);g.uniform3f(u.pos,0,0,0);g.uniform3f(u.sz,1,1,1);g.uniformMatrix3fv(u.rotation,false,unit);g.uniform3f(u.color,1,1,1);g.uniform3f(u.fogColor,.045,.12,.15);g.uniform2f(u.fogRange,10,30);for(const [k,v] of Object.entries({rockMix:0,roughness:d.rough,metallic:d.metal,windD:0,timeD:(t/1000)%4096,surfaceD:0,waterD:["ok_canetoad","jp_flyagaric","jp_lilyvalley","jp_digitalis","asia_kingcobra"].includes(id)?0:1,scan4:d.occlusion_declared===false?2:1,landLight4:0,wildMotion6:id==='octo'?1:id==='jelly'?2:id==='stone'?3:id==='lion'?4:id==='star'?5:id==='ok_canetoad'?3:0,alpha7:id==='jelly'?.57:1}))g.uniform1f(u[k],v);a.tex.forEach((tx,i)=>{g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,tx)});if(id==='jelly'){g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.enable(g.CULL_FACE);g.cullFace(g.BACK)}for(const q of a.groups){g.bindBuffer(g.ARRAY_BUFFER,q.v);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,q.i);for(const [i,n,o] of [[0,3,0],[1,3,12],[2,2,24],[3,4,32]]){g.enableVertexAttribArray(a.a[i]);g.vertexAttribPointer(a.a[i],n,g.FLOAT,false,48,o)}g.drawElements(g.TRIANGLES,q.count,g.UNSIGNED_SHORT,0)}g.depthMask(true);g.disable(g.BLEND);g.disable(g.CULL_FACE);if(g.getError()!==g.NO_ERROR){a.error='draw error';return false}node.getContext('2d').drawImage(c,0,0);node.dataset.rendered='true';node.dataset.previewMode7='pbr';a.draws++;return true;}
window.inspectionStatus7=()=>({id:inspect7?.id||null,ready:inspect7?.ready||0,error:inspect7?.error||null,draws:inspect7?.draws||0,zoom:inspectZoom7,pitch:inspectPitch7,angle:previewAngle});

function preview(t){const node=busy&&!$('overlay').hidden?document.querySelector('canvas[data-model]'):null;if(!node){previewNode=null;if(inspect7?.id)releaseInspect7();return}if(node!==previewNode){previewNode=node;previewAngle=node.dataset.model==='lion'?1.48:["habu","hime","taiwan","seasnake"].includes(node.dataset.model)?.15:.65;inspectPitch7=node.dataset.model==='star'?.85:["habu","hime","taiwan","seasnake"].includes(node.dataset.model)?.85:.28;inspectZoom7=1;dragX=null;lastPreview=-1000;node.onpointerdown=e=>{dragX=e.clientX;inspectDrag7=e.clientY;node.setPointerCapture(e.pointerId)};node.onpointermove=e=>{if(dragX!==null){previewAngle+=(e.clientX-dragX)*.018;inspectPitch7=Math.max(-.55,Math.min(1.15,inspectPitch7+(e.clientY-inspectDrag7)*.009));inspectDrag7=e.clientY;dragX=e.clientX;lastPreview=-1000}};node.onpointerup=node.onpointercancel=node.onlostpointercapture=()=>dragX=null;node.closest('.observe7').querySelectorAll('[data-zoom7]').forEach(b=>b.onclick=()=>{let n=Number(b.dataset.zoom7);inspectZoom7=n?Math.max(.7,Math.min(1.7,inspectZoom7+n*.2)):1;if(!n){previewAngle=node.dataset.model==='lion'?1.48:["habu","hime","taiwan","seasnake"].includes(node.dataset.model)?.15:.65;inspectPitch7=node.dataset.model==='star'?.85:["habu","hime","taiwan","seasnake"].includes(node.dataset.model)?.85:.28}lastPreview=-1000});node.onwheel=e=>{e.preventDefault();inspectZoom7=Math.max(.7,Math.min(1.7,inspectZoom7-e.deltaY*.001));lastPreview=-1000}}if(t-lastPreview<120)return;lastPreview=t;const rect=node.getBoundingClientRect(),dpi=Math.min(1.5,devicePixelRatio||1),pw=Math.max(160,Math.min(960,Math.round(rect.width*dpi))),ph=Math.max(120,Math.min(540,Math.round(rect.height*dpi)));if(node.width!==pw||node.height!==ph){node.width=pw;node.height=ph}const g=node.getContext('2d');if(!g)return;const status=node.closest('.observe7').querySelector('[data-preview7-status]');if(['habu','urchin','alocasia','physalia','catfish'].includes(node.dataset.model)&&drawHabuInspection11(node,t)){status.textContent=locale()==='ja'?'3D模式モデル':'Illustrative 3D';return}if(drawInspection7(node,t)){status.textContent=node.dataset.model==='cone'?(locale()==='ja'?'高精細3D・貝殻のみ':'Textured 3D · shell only'):(locale()==='ja'?'高精細 PBR 3D':'Textured PBR 3D');return}node.dataset.previewMode7='schematic';status.textContent=locale()==='ja'?'模式モデル':'Schematic model';let old=[vp,triangles,sw,sh];previewMode=true;try{sw=node.width;sh=node.height;triangles=[];let doctor=node.dataset.model==='doctor',e=entries.find(e=>e.id===node.dataset.model)||asiaStationsD18.find(e=>e.id===node.dataset.model),draw=()=>{if(doctor)doctorModel(t,0,0);else if(e)detailed(e,t,0,0,0)};let b=[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]];previewBounds10=b;try{draw()}finally{previewBounds10=null}let center=b[0].map((v,i)=>(v+b[1][i])/2),radius=Math.hypot(...b[1].map((v,i)=>(v-b[0][i])/2));if(!Number.isFinite(radius)||radius<.01){center=[0,.4,0];radius=.5}let aspect=sw/sh,dir=[Math.sin(previewAngle)*Math.cos(inspectPitch7),Math.sin(inspectPitch7),Math.cos(previewAngle)*Math.cos(inspectPitch7)],right=norm(cross([0,1,0],dir)),up=cross(dir,right),f=1/Math.tan(Math.PI/5.5),fit=.24;for(let i=0;i<8;i++){let q=[b[i&1][0]-center[0],b[(i>>1)&1][1]-center[1],b[(i>>2)&1][2]-center[2]];if(q.every(Number.isFinite))fit=Math.max(fit,dot(q,dir)+Math.max(Math.abs(dot(q,right))*f/aspect/.85,Math.abs(dot(q,up))*f/.85,.15))}let dist=Math.max(.2,fit)/inspectZoom7,eye=center.map((v,i)=>v+dir[i]*dist);vp=camera(eye,center,aspect);g.fillStyle='#203a40';g.fillRect(0,0,sw,sh);draw();paint(g);node.dataset.fit10=JSON.stringify({center,radius,dist});node.dataset.rendered='true'}finally{[vp,triangles,sw,sh]=old;previewMode=false}}
function terrainGradient013(g,c){const e=terrainEye013;if(!e)return c;const base=rgb(c),light=.65+.35*.9/1.11;const color=q=>{const f=fogAmount(q);return 'rgb('+base.map((v,i)=>Math.round(255*(v*light*(1-f)+fogRGB[i]*f))).join(',')+')'};let pts=[];for(let d of [.3,.5,.75,1,1.5,2,2.5,3,4,5,6,7,8,10,12,15,18,22,26,32,45,65,100]){let x=e[0]-Math.sin(yaw)*d,z=e[2]-Math.cos(yaw)*d,y=-.025,q=vp[3]*x+vp[7]*y+vp[11]*z+vp[15];if(q>.12){let py=(1-(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/q)/2;pts.push([py,q])}}pts.sort((a,b)=>a[0]-b[0]);let grad=g.createLinearGradient(0,0,0,sh);grad.addColorStop(0,color(fogFar));for(let [y,q] of pts)if(y>0&&y<1)grad.addColorStop(y,color(q));grad.addColorStop(1,color(pts.filter(p=>p[0]>=1)[0]?.[1]??pts.at(-1)?.[1]??fogNear));return grad}
function paint(g){triangles.sort((a,b)=>(a.ground?0:a.background?1:2)-(b.ground?0:b.background?1:2)||(a.ground&&b.ground?a.layer-b.layer:0)||b.depth-a.depth);const gradients=new Map();for(let f of triangles){g.beginPath();g.moveTo(...f.pts[0]);g.lineTo(...f.pts[1]);for(let i=2;i<f.pts.length;i++)g.lineTo(...f.pts[i]);g.closePath();let color=f.color;if(f.ground&&f.layer===1&&!previewMode){if(!gradients.has(f.base))gradients.set(f.base,terrainGradient013(g,f.base));color=gradients.get(f.base)}g.fillStyle=color;g.fill();if(f.ground){g.strokeStyle=color;g.lineWidth=.7;g.stroke()}}}
window.modelCoverage=()=>Object.fromEntries(entries.map(e=>[e.id,modelTypes[e.id]||null]));window.modelPreviewAngle=()=>previewAngle;
const fishFin015D=buffer([0,0,0,1,0,0,0,.5,-1,1,0,0,0,-.5,-1,1,0,0,0,0,0,-1,0,0,0,-.5,-1,-1,0,0,0,.5,-1,-1,0,0]);
// No.015-D3: offline converted CC0 meshes and source skeletal animation samples.
let importedData015D3={};
function decode015D3(s,signed){const a=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),d=new DataView(a.buffer);return Array.from({length:a.length/2},(_,i)=>signed?d.getInt16(i*2,true):d.getUint16(i*2,true))}
function meshPose015D3(group,frame,name){const pos=decode015D3(group.poses[frame],true),idx=decode015D3(group.idx,false),v=[],p=i=>pos.slice(i*3,i*3+3).map(x=>x/32760);for(let i=0;i<idx.length;i+=3){const a=p(idx[i]),b=p(idx[i+1]),c=p(idx[i+2]),u=b.map((x,k)=>x-a[k]),w=c.map((x,k)=>x-a[k]),n=cross(u,w),l=Math.hypot(...n);if(l<1e-9)continue;for(const pt of [a,b,c])v.push(...pt,...n.map(x=>x/l))}const m=buffer(v);m.roughness015D3=group.roughness;m.metallic015D3=group.metallic;m.wind015D=name!=='fish'&&name!=='mossRock'&&!/wood|bark/i.test(group.material);m.style015D=name==='fish'?4:name==='mossRock'?5:2;m.rock015D3=name==='mossRock';return {m,c:/leafsGreen|^grass$/i.test(group.material)?'#467d43':/woodBark/i.test(group.material)?'#92785b':group.color};}
let importedMeshes015D3={};function d26InitImported(){importedMeshes015D3=Object.fromEntries(Object.entries(importedData015D3).map(([name,d])=>[name,Array.from({length:d.frames},(_,f)=>d.groups.map(g=>meshPose015D3(g,f,name)))]))}
let importedDraws015D3={};
function drawImported015D3(name,x,y,z,scale,angle,frame=0){const im=importedMeshes015D3[name];if(!im)return false;for(const {m,c} of im[frame])mesh(m,x,y,z,scale,scale,scale,c,rotY(angle));importedDraws015D3[name]=(importedDraws015D3[name]||0)+1}
window.assetStatus015D3=()=>({counts:{...importedDraws015D3},models:Object.fromEntries(Object.entries(importedData015D3).map(([n,d])=>[n,{tri:d.tri,frames:d.frames,joints:d.joints,channels:d.channels,duration:d.duration}]))});


let assets9Data={};
let atlasImages9={};
const cache9={},atlas9={},atlasTextures9={},draws9={};
function atlasDraw9(name,x,y,z,w,h,d,angle){const a=assets9Data[name];if(!a||!gl||previewMode||outside8({radius8:1.5},x,y,z,w,h,d))return false;let o=atlas9[name];if(!o){o=atlas9[name]={ready:false,error:null,groups:[]};try{for(const g of a.groups){let pos=decode015D3(g.poses[0],true),idx=decode015D3(g.idx,false),uvb=Uint8Array.from(atob(g.uv),c=>c.charCodeAt(0)),uv=new DataView(uvb.buffer),v=[];let P=i=>pos.slice(i*3,i*3+3).map(x=>x/32760);for(let i=0;i<idx.length;i+=3){let q=idx.slice(i,i+3),p=q.map(P),n=cross(p[1].map((x,j)=>x-p[0][j]),p[2].map((x,j)=>x-p[0][j])),l=Math.hypot(...n);if(l<1e-9)continue;for(let j=0;j<3;j++)v.push(...p[j],...n.map(x=>x/l),uv.getFloat32(q[j]*8,true),uv.getFloat32(q[j]*8+4,true))}let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);o.groups.push({b,count:v.length/8});}let tex=atlasTextures9[a.atlasKey];if(!tex){tex=atlasTextures9[a.atlasKey]={ready:false,error:null,tex:null};let img=new Image();img.onload=()=>{try{if(gl.isContextLost())throw Error('context lost');tex.tex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);tex.ready=gl.getError()===gl.NO_ERROR;if(!tex.ready)tex.error='texture upload'}catch(e){tex.error=String(e)}finally{gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.activeTexture(gl.TEXTURE0)}};img.onerror=()=>tex.error='PNG decode';img.src='data:image/png;base64,'+atlasImages9[a.atlasKey]}Object.defineProperties(o,{ready:{get:()=>tex.ready},tex:{get:()=>tex.tex},error:{get:()=>tex.error,configurable:true}});}catch(e){o.error=String(e)}finally{bound=null}}if(!o.ready)return false;gl.uniform1f(loc.scan4,3);try{gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,w,h,d);gl.uniformMatrix3fv(loc.rotation,false,rotY(angle));gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.windD,0);gl.uniform1f(loc.roughness,.8);gl.uniform1f(loc.metallic,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.tex);for(const g of o.groups){gl.bindBuffer(gl.ARRAY_BUFFER,g.b);for(const [a,n,offset] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,32,offset)}gl.drawArrays(gl.TRIANGLES,0,g.count);stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++}draws9[name]=(draws9[name]||0)+1;return true}finally{gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.activeTexture(gl.TEXTURE0);bound=null}}
function drawAsset9(name,x,y,z,size,angle=0,t=0){const d=assets9Data[name];if(!d)return false;if(d.atlasKey)return atlasDraw9(name,x,y,z,size,size,size,angle);let frame=d.frames>1?Math.floor(((t/1000+x*.17+z*.13)%d.duration)/d.duration*d.frames)%d.frames:0,key=name+':'+frame;if(!cache9[key])cache9[key]=d.groups.map(g=>{let o=meshPose015D3(g,frame,name);o.m.wind015D=d.frames===1&&!/rock|cliff|boat/i.test(name);o.m.style015D=d.frames>1?4:/rock|cliff/i.test(name)?5:2;if(/rock|cliff/i.test(name)){o.m.rock015D3=true;o.c=g.material==='grass'?'#647950':'#958e7e'}if(/grass|leaf/i.test(g.material))o.c='#527b46';return o});let before=stats015B.draws;for(const {m,c} of cache9[key])mesh(m,x,y,z,size,size,size,c,rotY(angle));if(stats015B.draws>before){draws9[name]=(draws9[name]||0)+1;return true}return false}
window.assetStatus9=()=>({models:Object.fromEntries(Object.entries(assets9Data).map(([n,d])=>[n,{tri:d.tri,frames:d.frames,atlas:!!d.atlasKey}])),drawn:{...draws9},atlas:Object.fromEntries(Object.entries(atlas9).map(([n,a])=>[n,{ready:a.ready,error:a.error}])),cached:Object.keys(cache9).length,atlasTextures:Object.keys(atlasTextures9).length});
// Background village only: existing traversable town and collision geometry untouched.
function townHouse9(o,t){if(!gl||S.quality==='low'||o.kind!=='house'||o.x<=12||o.z<=12)return false;const n=['houseH','houseI','houseA'][Math.abs(Math.floor(o.x/8+o.z/8))%3],d=assets9Data[n];if(!d)return false;return atlasDraw9(n,o.x,0,o.z,o.w/Math.max(.05,d.span[0]),(o.h+.72)/Math.max(.05,d.span[1]),o.d/Math.max(.05,d.span[2]),0)}
// Keep street details on existing paths or within already-blocked building lots.
function scenery9(zone,t){if(!gl||S.quality==='low')return;if(zone==='town'){for(const [n,x,z,s,a] of [['crossing',6,6,1.7,0],['road',6,2.5,1.7,0],['road',6,9.5,1.7,0],['intersection',52,52,3.8,0]])if(Math.hypot(x-S.x,z-S.z)<12)drawAsset9(n,x,.035,z,s,a,t);let lots=Land.visible(zone,S.x,S.z,10).filter(o=>o.kind==='house').sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z)).slice(0,3);for(let i=0;i<lots.length;i++){let o=lots[i],x=o.x,z=o.z;drawAsset9(['pole','streetLight','traffic'][i],x,0,z+o.d*.36,1.35,0,t);drawAsset9('fence',x,0,z+o.d*.42,Math.min(o.w*.75,1.4),0,t);if(i===0)drawAsset9('wires',x,o.h+.8,z,Math.min(o.w,.95),0,t)}}else if(['beach','asia_coast'].includes(zone)){drawAsset9('boat',5,0,-.9,1.6,.4,t)}}

function reefFish(f,t){if(gl&&S.quality!=='low'&&Math.hypot(f.x-S.x,f.z-S.z)<9){if(f.i%4!==0){let n=['fish','fish2','fish3','manta'][f.i%4];drawAsset9(n,f.x,f.y,f.z,n==='manta'?.75:.50,f.heading,t);return}const d=importedData015D3.fish;if(!d)return;const frame=Math.floor(((t/1000+f.x*.17+f.z*.13)%d.duration)/d.duration*d.frames)%d.frames;drawImported015D3('fish',f.x,f.y,f.z,.50,f.heading,frame);return}const R=rotY(f.heading),p=(a,b,c)=>spin([a,b,c],f.heading).map((v,i)=>v+[f.x,f.y,f.z][i]);let phase=t*.009+f.x*2+f.z,wag=Math.sin(phase)*.40+Math.sin(phase*2.05+1.1)*.13,yaw2=Math.sin(phase*.9)*.07;mesh(B,f.x,f.y,f.z,.21,.19,.43,f.color,rotY(f.heading+yaw2));mesh(fishFin015D,...p(0,0,-.19),1,.19,.16,f.color,rotY(f.heading+yaw2-wag*.65));const nearF=Math.hypot(f.x-S.x,f.z-S.z)<6;for(const k of [-1,1]){if(nearF)mesh(B,...p(k*.09,.035,.12),.035,.035,.035,'#24424c');mesh(B,...p(k*.10,-.025,.015),.10,.025,.13,f.color,rotY(f.heading+yaw2+k*(.4+Math.sin(phase)*.22)));}}
// No.013: bounded, cached decorative scenery. Gameplay coordinates/colliders unchanged.
const sceneryCache=new Map();
function rnd013(i){const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v)}
function terrain013(zone){if(sceneryCache.has(zone))return sceneryCache.get(zone);const Z=zones[zone],sea=isSea(zone),museum=zone==='museum',groups=new Map();
 const add=(c,pts,n=[0,1,0])=>{if(!groups.has(c))groups.set(c,[]);const a=groups.get(c);for(const p of pts)a.push(...p,...n)};
 const quad=(c,x,z,w,d,y=0)=>add(c,[[x,y,z],[x,y,z+d],[x+w,y,z+d],[x,y,z],[x+w,y,z+d],[x+w,y,z]]);
 const main=sea?(zone==='reef'?'#cfc6a6':'#bcb28e'):Z.ground;
 // Small color variation, not a checkerboard; distant ground never enters collision geometry.
 const limit=museum?0:14;for(let x=-limit;x<12+limit;x+=2)for(let z=-limit;z<12+limit;z+=2){let near=x>=0&&x<12&&z>=0&&z<12;let tone=Math.floor(rnd013(x*31+z*17)*5)-2;let c=sea?main:tint(main,tone*.004);if(!near&&!museum&&!sea)c=tint(main,-.012+tone*.004);quad(c,x,z,2,2,-.025)}
 if(zone==='town'){quad('#788481',5.15,0,1.7,12,.006);quad('#788481',0,5.15,12,1.7,.007);for(let i=0;i<12;i+=1.5){if(i<4.8||i>7.2){quad('#d8d0a9',5.98,i,.045,.65,.014);quad('#d8d0a9',i,5.98,.65,.045,.014)}}}
 else if(bootZone(zone)){const c='#b7a17a';add(c,[[0,.006,0],[.8,.006,0],[12,.006,11.2],[0,.006,0],[12,.006,11.2],[12,.006,12],[0,.006,0],[12,.006,12],[11.2,.006,12],[0,.006,0],[11.2,.006,12],[0,.006,.8]])}
 // Grass tufts: fixed seed, outside path and away from hazards/props. No new interaction or collision.
 if(isLand(zone)&&zone!=='town'&&zone!=='beach'){for(let i=0;i<150;i++){let x=.4+11.2*rnd013(i*3+5),z=.4+11.2*rnd013(i*3+6);if(Land.path(zone,x,z)||Land.hit(zone,x,z)||entries.some(e=>e.zone===zone&&Math.hypot(x-e.x,z-e.z)<.65)||Math.hypot(x-5,z-5)<.7)continue;let h=.08+.14*rnd013(i*3+7),c=['#557d42','#769450','#94aa64'][i%3];for(let k=0;k<3;k++){let a=k*2.1+i;let dx=Math.cos(a)*.04,dz=Math.sin(a)*.04;add(c,[[x-dx,0,z-dz],[x+dx,0,z+dz],[x+dx*2,h,z+dz*2]],[0,1,0])}}}
 const meshes=[...groups].map(([c,v])=>{let m=buffer(v);m.ground=v.every((n,i)=>i%6!==1||n<.02);m.layer=v[1]<0?1:2;if(m.layer===1)m.style015D=12;return {c,m}});sceneryCache.set(zone,meshes);return meshes}
// No.015-D2 original geometry, no external assets. Normalized coordinates.
function makeDetail015D2(){
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function tri(out,a,b,c){const n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-9)return;for(const p of [a,b,c])out.push(...p,...n.map(x=>x/l))}
 function quad(out,a,b,c,d){tri(out,a,b,c);tri(out,a,c,d)}
 function tube(out,points,radii,K=8){let rings=[];for(let i=0;i<points.length;i++){let p=points[i],v=sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]),l=Math.hypot(...v);v=v.map(x=>x/l);let a=cross(v,Math.abs(v[1])>.9?[1,0,0]:[0,1,0]),al=Math.hypot(...a);a=a.map(x=>x/al);let b=cross(v,a);rings.push(Array.from({length:K},(_,k)=>{let t=k*Math.PI*2/K;return p.map((x,j)=>x+radii[i]*(Math.cos(t)*a[j]+Math.sin(t)*b[j]))}))}for(let i=0;i<rings.length-1;i++)for(let k=0;k<K;k++){let j=(k+1)%K;quad(out,rings[i][k],rings[i][j],rings[i+1][j],rings[i+1][k])} }
 let tile=[],ridge=[],stone=[[],[],[]],roots=[],fern=[],fin=[[],[]],head=[],tail=[];
 // roof ridge runs along Z; separate rows of raised semicircular channels.
 for(const side of [-1,1])for(let row=0;row<6;row++)for(let col=0;col<10;col++){
  let u0=.5*row/6,u1=.5*(row+1)/6,z0=-.5+col*.1,z1=z0+.1;
  const P=(u,z,k)=>[side*u,.5-u+.012+.022*Math.sin(Math.PI*k/4),z];
  for(let k=0;k<4;k++){let a=P(u0,z0+(z1-z0)*k/4,k),b=P(u1,z0+(z1-z0)*k/4,k),c=P(u1,z0+(z1-z0)*(k+1)/4,k+1),d=P(u0,z0+(z1-z0)*(k+1)/4,k+1);if(side>0)quad(tile,a,d,c,b);else quad(tile,a,b,c,d)}
 }
 tube(ridge,[[0,.52,-.53],[0,.53,.53]],[.037,.037],10);
 // staggered rough masonry courses, front face with bevel-like irregular edges.
 for(let row=0;row<3;row++)for(let col=0;col<7;col++){
  let x=-.5+col/7+(row%2?.025:0),w=.126,y=row/3+.025,h=.28,z=.01+((col*7+row*11)%5)*.004;let L=Math.max(-.49,x),R=Math.min(.49,x+w);if(R<=L)continue;
  let pts=[[L,y+.035,z],[L+.02,y,z],[R-.02,y,z],[R,y+.04,z],[R-.015,y+h,z],[L+.015,y+h,z]];let mid=[(L+R)/2,y+h*.5,z+.028];
  for(let j=0;j<pts.length;j++)tri(stone[(col+row)%3],mid,pts[j],pts[(j+1)%pts.length]);
 }
 for(let i=0;i<7;i++){let t=i*2*Math.PI/7,c=Math.cos(t),s=Math.sin(t);tube(roots,[[c*.09,.78,s*.09],[c*.20,.39,s*.20],[c*.35,.12,s*.35],[c*.46,.015,s*.46]],[.075,.064,.05,.025],7)}
 // fern: curved fronds with individually shaped paired leaflets.
 for(let i=0;i<7;i++){let a=i*2*Math.PI/7,c=Math.cos(a),s=Math.sin(a),P=(t,o=0,dy=0)=>[c*t*.49-s*o,.08+.72*t-.43*t*t+dy,s*t*.49+c*o];for(let j=1;j<=8;j++){let t=j/9,span=.115*Math.sin(Math.PI*t);for(let k of [-1,1]){let p=P(t),q=P(t+.09,k*span,.018),r=P(t+.16),m=P(t+.07,k*span*.5,.032);tri(fern,p,q,m);tri(fern,q,r,m);tri(fern,m,r,q);tri(fern,m,q,p)}}}
 // radial fin fan in local X/Z plane, alternating material strips.
 for(let i=0;i<10;i++){let a=-.72+i*.144,b=a+.144;let P=t=>[Math.sin(t)*.66,.08,Math.cos(t)*.63];let A=P(a),B=P(b),O=[0,0,0];tri(fin[i%2],O,A,B);tri(fin[i%2],O,B,A)}
 // tapered viper head, ring planes along X, elliptical cross section.
 const sections=[[-.10,.065,.055],[-.04,.105,.077],[.045,.095,.068],[.13,.051,.044],[.15,.028,.024]],rings=sections.map(([x,w,h])=>Array.from({length:12},(_,k)=>[x,Math.cos(k*Math.PI/6)*h,Math.sin(k*Math.PI/6)*w]));
 for(let i=0;i<rings.length-1;i++)for(let k=0;k<12;k++){let j=(k+1)%12;quad(head,rings[i][k],rings[i][j],rings[i+1][j],rings[i+1][k])}
 for(const i of [0,rings.length-1])for(let k=0;k<12;k++)tri(head,[sections[i][0],0,0],rings[i][k],rings[i][(k+1)%12]);
 // flattened swimming tail.
 for(const side of [-1,1]){let a=[0,0,0],b=[-.18,.10,.012*side],c=[-.30,.055,.008*side],d=[-.30,-.055,.008*side],e=[-.18,-.10,.012*side];tri(tail,a,b,c);tri(tail,a,c,d);tri(tail,a,d,e)}
 return {tile,ridge,stone0:stone[0],stone1:stone[1],stone2:stone[2],roots,fern,fin0:fin[0],fin1:fin[1],head,tail};
}
const detail015D2=Object.fromEntries(Object.entries(makeDetail015D2()).map(([k,v])=>[k,buffer(v)]));detail015D2.fern.wind015D=true;detail015D2.fern.style015D=2;
const roof013=buffer((()=>{let v=[];let a=[-.5,0,-.5],b=[.5,0,-.5],c=[-.5,0,.5],d=[.5,0,.5],e=[0,.5,-.5],f=[0,.5,.5];for(const [pts,n] of [[[a,c,f,a,f,e],[-.7,.7,0]],[[b,e,f,b,f,d],[.7,.7,0]],[[a,e,b],[0,0,-1]],[[c,d,f],[0,0,1]]])for(const p of pts)v.push(...p,...n);return v})());
const shadow013=buffer((()=>{let v=[];for(let i=0;i<14;i++){let a=i*Math.PI/7,b=(i+1)*Math.PI/7;for(let p of [[0,0,0],[Math.cos(a)*.5,0,Math.sin(a)*.5],[Math.cos(b)*.5,0,Math.sin(b)*.5]])v.push(...p,0,1,0)}return v})());shadow013.ground=true;shadow013.layer=3;
const palm013=buffer((()=>{let v=[];const n=6;const P=(i,k)=>{let t=i/n,w=.16*Math.sin(Math.PI*t);return [k*w,.28*Math.sin(t*Math.PI)-.30*t*t+((k===0)?.035:0),t*.92]};for(let i=0;i<n;i++)for(let k of [-1,0]){let a=P(i,k),b=P(i,k+1),c=P(i+1,k),d=P(i+1,k+1);for(let p of [a,c,d,a,d,b])v.push(...p,k===-1?-.28:.28,.92,.12)}return v})());
// No.014: original, lightweight Okinawa-inspired landmarks. Visual motifs are schematic.
function roof015D2(x,y,z,w,h,d){mesh(roof013,x,y,z,w,h,d,'#a65743');if(S.quality==='low'||Math.hypot(x-S.x,z-S.z)>13)return;mesh(detail015D2.tile,x,y,z,w,h,d,'#b96d51');mesh(detail015D2.ridge,x,y,z,w,h,d,'#d5b09a')}
function stoneWall015D2(x,y,z,w,h){for(let i=0;i<3;i++)mesh(detail015D2['stone'+i],x,y,z,w,h,1,['#bbb6a0','#d1c9b0','#a9a58f'][i]);}
function landmarks014(zone,t){
 if(S.quality==='low')return;
 background013=true;
 try{
  if(zone==='town'){
   for(let i=0;i<8;i++){
    let a=i*Math.PI/4,x=6+Math.cos(a)*14.4,z=6+Math.sin(a)*14.4;
    // Ryukyu limestone wall, red tiled gable, windbreak, and concrete roof tank.
    for(let j=-2;j<=2;j++)box(x+j*.43,.45,z+2.1,.42,.9,.4,j%2?'#b3ae96':'#c9c2a4');
    if(i%2===0){box(x,1.7,z,2.8,3.4,2.7,'#b9bcb2');box(x+.65,3.65,z,.65,.52,.65,'#5b777c');box(x+.65,3.97,z,.72,.12,.72,'#415d64')}
    else{box(x,1.65,z,3.1,3.3,2.6,'#ded0ad');roof015D2(x,3.3,z,3.5,1,3);for(let j=-3;j<=3;j++)box(x+j*.47,3.33,z+1.43,.06,.08,.12,'#e69a68')}
    for(let j of [-1,1]){limb([x+j*2.2,0,z],[x+j*2.2,3.6,z],.2,'#675940');ball(x+j*2.2,3.7,z,.85,1.5,.78,'#315c3e')}
   }
  }else if(['beach','asia_coast'].includes(zone)){
   for(let i=0;i<10;i++){let x=-8+i*2.8,z=-3.4+Math.sin(i)*.55;ball(x,-.3,z,1.5,.65,1.1,i%2?'#d5d3b5':'#bdc4b4')}
   // Protective bathing-area net, shown only as distant scenery.
   for(let i=0;i<12;i++){let x=-4+i*1.85;limb([x,-.65,-2],[x,.13,-2],.025,'#b6b6a0');if(i<11)limb([x,.1,-2],[x+1.85,.1,-2],.018,'#9d9b81')}
  }else if(zone==='forest'){
   for(let i=0;i<20;i++){let a=i*2.399,r=12.2+3*rnd013(i+37),x=6+Math.cos(a)*r,z=6+Math.sin(a)*r,h=3.7+3*rnd013(i+81);if(treeOccludes10(x,z,h,'palm'))continue;limb([x,0,z],[x,h,z],.2,'#776149');for(let j=0;j<6;j++){let b=j*1.047+i;mesh(palm013,x,h,z,1.6,1.6,1.6,j%2?'#477b48':'#326a42',rotY(b))}}
  }else if(isSea(zone)){
   for(let i=0;i<12;i++){let a=i*2.399,x=6+Math.cos(a)*11.7,z=6+Math.sin(a)*11.7;ball(x,-1.2,z,1.2,.6,1,'#878c79');for(let j=0;j<4;j++)limb([x,-.5,z],[x+(j-1.5)*.38,.18+(j%2)*.26,z+.2],.07,j%2?'#b27f82':'#a9a77e')}
  }
 }finally{background013=false}
}
const ground014B=buffer([0,0,0,0,1,0,0,0,1,0,1,0,1,0,1,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,0,0,1,0]);ground014B.ground=true;ground014B.layer=1;ground014B.style015D=12;
function terrain014B(zone){if(zone==='museum')return;let gx=Math.floor(S.x/20),gz=Math.floor(S.z/20);for(let ix=Math.max(0,gx-1);ix<=Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gx+1);ix++)for(let iz=Math.max(0,gz-1);iz<=Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gz+1);iz++)mesh(ground014B,ix*20,-.03,iz*20,20,1,20,isSea(zone)?'#c4b795':zones[zone].ground)}
function scenery013(zone,sea,t){for(const {c,m} of terrain013(zone))mesh(m,0,0,0,1,1,1,c);if(zone==='museum')return;const Z=zones[zone];background013=true;try{if(sea){for(let i=0;i<10;i++){let a=i*Math.PI/5;ball(6+Math.cos(a)*16,-.9,6+Math.sin(a)*16,5,2.8,5,'#739a91')}return}if(zone==='town'){for(let i=0;i<12;i++){let a=i*Math.PI/6,x=6+Math.cos(a)*15,z=6+Math.sin(a)*15,h=1.2+rnd013(i+22)*1.3;box(x,h/2,z,2,h,1.9,'#abb9b0');mesh(roof013,x,h,z,2.2,.8,2.1,'#927c68')}return}
 for(let i=0;i<10;i++){let a=i*Math.PI/5;ball(6+Math.cos(a)*23,-1.7,6+Math.sin(a)*23,12,5+3*rnd013(i),12,['beach','asia_coast'].includes(zone)?'#98ad92':tint(Z.ground,-.06))}
 if(['beach','asia_coast'].includes(zone)||zone==='town')return;for(let i=0;i<16;i++){let a=i*Math.PI/8,r=9.7+2*rnd013(i+3),x=6+Math.cos(a)*r,z=6+Math.sin(a)*r,h=1.7+rnd013(i+10)*1.7;if(treeOccludes10(x,z,h))continue;limb([x,0,z],[x,h,z],.25,'#806448');ball(x,h,z,1.7,1.1,1.5,'#47734c');if(S.quality!=='low')ball(x+.28,h+.4,z,1.2,.8,1.2,'#66935a')}}finally{background013=false}
}
const caustic013=new Map();
function caustics013(zone,t){if(S.quality==='low')return;const phase=Math.floor(t/420)%5,key=zone+phase;let m=caustic013.get(key);if(!m){const v=[];for(let i=0;i<65;i++){const x=rnd013(i*4+3)*12,z=rnd013(i*4+4)*12,a=rnd013(i*4+5)*6.28+phase*.09,len=.12+rnd013(i*4+6)*.24,dx=Math.cos(a)*len,dz=Math.sin(a)*len,k=.012;for(let p of [[x,.004,z],[x+dx,.004,z+dz],[x+dx-dz*k,.004,z+dz+dx*k],[x,.004,z],[x+dx-dz*k,.004,z+dz+dx*k],[x-dz*k,.004,z+dx*k]])v.push(...p,0,1,0)}m=buffer(v);m.ground=true;m.layer=2;caustic013.set(key,m)}mesh(m,0,0,0,1,1,1,zone==='reef'?'#d6cda9':'#c5bb98')}
function shadowAt013(x,z,w,d,zone,y=.019){let blend=gl&&!previewMode&&S.quality!=='low';if(blend){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}try{mesh(shadow013,x,y,z,w,1,d,tint(Land.path(zone,x,z)?(zone==='town'?'#788481':'#b7a17a'):zones[zone].ground,-.12))}finally{if(blend){gl.depthMask(true);gl.disable(gl.BLEND)}}}

// No.015-C2: five CC0 Kenney meshes, quantized from original GLBs, palette adapted.
const meshData015C2={"palm":{"sha":"dda114da2a44d99ebb1c59e9e7c42714a6b8f371","ratio":[0.6177,0.6687],"v":"cQpyiAB4dwB4jgpydwCHcQqNiACHe/KEe/J7hPKEjgqNhPJ7N/twK+47Fe5eTftNgPKMePKMh/KMh/Jzi/J5i/KGj/KAePJzdPKGdPJ5cPKAgPJza/KGbvtfWPuCfPJslu7mddb/j9b/ae7mafvClvvC1PXEyP+Psv+y6vWhlvueb/KMafuekPKMTf+yWP99N/+Pbv+gaf89lvUZafUZlv89K/XEFfWhp/99kf+gitkAcNkAYfl7dfmaANZMDdY3k/lpbPlplv9haf9hkftfg/JslPKGp/uCyPtw1O47svtN6u5e/NZI79Yzivmanvl7/9mz8tnIA9m3ENnM","g":[["woodBark","AAECAQADAAQFBAACAQQCBAEGBwAFAAcIAwkKCQMLCgQGBAoFCAMAAwgLCQUKBQkHBgMKAwYB"],["leafsGreen","DA0ODQwPDg0MDwwNCQgHCAkLBxAJEAcRCBEHCRASCRILCxITExIUFBIVFBUWFxEIFxgRGRgXGBkaFwgbGwgLGwsTBwgJCwkICRAHEQcQBxEIEhAJCxIJExILFBITFRIUFhUUCBEXERgXFxgZGhkYGwgXCwgbEwsbHB0eHRwaHRoZHRkfHxkXHh0cGhwdGRodHxkdFxkfICEiISAjIiEgIyAhHg8MDx4dDA8eHR4PICQjJCAlIyQgJSAkJicoJyYpKCcmKSYnKissKyoRESoQECoSEiotLCsqESorECoREioQLSoSLi8wLy4xMC8uMS4vMjM0MzI1NDMyNTIzNjA3MDYuNzA2LjYwKDg5OCgnOTgoJyg4NDo7OjQzOzo0MzQ6MTwvPDEaGjE9Gj0YGD0RLzwxGjE8PTEaGD0aET0YDT4OPg0/Dj4NPw0+QBsTG0AXF0BBQUBCQUJDExtAF0AbQUAXQkBBQ0JBE0RFRBMURBQWRBZGREZHRUQTFBNEFhRERhZER0ZESElKSUhLSklIS0hJTElLSUxNS0lMTUxJThUSFU45FTkWFjlPTzk4EhVOOU4VFjkVTzkWODlPR0pESkdIREpHSEdKJSwkLCUqJCwlKiUsQzUyNUNCMjVDQkM1UCZRJlApUSZQKVAmNlJTUjY3U1I2NzZS"]],"tri":186},"tree":{"sha":"c62128c0eca4812e6784349b362ce99ac325ef36","ratio":[0.6563,0.5684],"v":"TtHiAFiAQFj/HdGAgP+AsdEdTtEd4tGAsdHiv1gAQFgAv1j/TjYcTjbjHDaAcTZusTYcjjZujjaRcTaRsTbj4zaA/1iAaABlaACalwBllwCa","g":[["leafsGreen","AAECAQADBAMABQYEBwQIBgkKCQYFCAILAggADA0ODQwPDwwQDxARERASEw0PDRMUFBMSFBIQFBAVFBYLFhQVCg4BDgoMCQcWBwkFChAMEAoJFggLCBYHBAYDAQ0CDQEOCAQACw0UDQsCBgEDAQYKEBYVFhAJBwUE"],["woodBark","ExcYFxMPDxkXGQ8RGRIaEhkRGRgXGBkaEhgaGBIT"]],"tri":50},"leaf":{"sha":"892506b42f756ce42a0c0d7dbdadd8c29c07ecc0","ratio":[0.9555,0.9555],"v":"f6F/gAC9vQB//1F/yUN/3st/NkN/QgB/Ict/AFF/gGf/gFTJf8t/gP/ef/8hfwBCf1Q2f2cA","g":[["leafsGreen","AAECAwQCBAACAAQFAAYHBgAICQcGAgQDAgAEBQQABwYACAAGBgcJAAcBAQoLCwwBDAsNAQwAAAwOAA4PDw4QEQ8QCwoBAQwLDQsMAAwBDgwADw4AEA4PEA8RDwcAAAIP"]],"tri":32},"rock":{"sha":"7bf6574e6f1d565f1997449c886861e85d423892","ratio":[6.6135,6.1954],"v":"kv/pO/8WFv9fu/9F6f/eAABYlgD//wDyLQAAxwA5","g":[["grass","AAECAQADAwAE"],["dirt","AAUGBQACBAYHBgQAAQUCBQEIAQkICQEDCQQHBAkDCAYFBggJBgkH"]],"tri":16},"flower":{"sha":"89495cb808c26764598a5aff812848ea4054154a","ratio":[0.5439,0.619],"v":"tgBpigCAigBTigCstgCW4gCAoJ9pzJ9/tp90/zaspzbY+0z//zZTpzYnoJ+WoJ9/UDasUDZTtp+L+0wAAEx/159c1/+j15+j1/9c8fZG8fa5h/9ch/+jbfZGh59ch5+jbfa5","g":[["grass","AAECAQADAwAEBAAFBgACAAYFBQYHCQoLCwoJDAAFAAwCAgwNBQAMAgwADQwCCgQDBAoFBQoJAwQKBQoECQoFDgEDAQ4PAQ8CAg8GARADEAEREQECAxABEQEQAgERBwQFBAcDAwcODgcSDBMNDRMMERQQEBQR"],["colorRed","FRYXFhUYFxkaGRcVGhkXFRcZFhscGxYYHRUeFR0ZHhUdGR0VGxUeFRsYGx8cHxseHgYfBh4VBhUICBUHDh8GHw4XFwcVFw4SFxIHHR8gHx0eIB8dHh0fGh8XHxogFx8aIBofFh8XHxYc"]],"tri":74}};
const assetMeshes015C2=Object.fromEntries(Object.entries(meshData015C2).map(([name,data])=>{
 const bytes=Uint8Array.from(atob(data.v),c=>c.charCodeAt(0));
 const p=i=>[bytes[i*3]/255-.5,bytes[i*3+1]/255,bytes[i*3+2]/255-.5];
 return [name,data.g.map(([material,b64])=>{const idx=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),v=[];
 for(let i=0;i<idx.length;i+=3){const a=p(idx[i]),b=p(idx[i+1]),c=p(idx[i+2]),u=b.map((x,j)=>x-a[j]),w=c.map((x,j)=>x-a[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n);if(l<1e-9)continue;for(const pt of [a,b,c])v.push(...pt,...n.map(x=>x/l));}
 const m=buffer(v);if(material==='leafsGreen'||(material==='grass'&&name==='leaf')){m.wind015D=true;m.style015D=2;}return {material,m};})];
}));
let assetDraws015C2={};
function place015C2(name,x,y,z,w,h,d,angle=0,sea=false){const pal={woodBark:'#806044',leafsGreen:name==='palm'?'#477e48':'#427445',grass:name==='rock'?(sea?'#8d9b89':'#b0b39b'):'#527b43',dirt:sea?'#8c9990':'#c4bba1',colorRed:'#c84945'};
 for(const {material,m} of assetMeshes015C2[name])mesh(m,x,y,z,w,h,d,pal[material]||'#708b5b',rotY(angle));
 assetDraws015C2[name]=(assetDraws015C2[name]||0)+1;
}
// D8 staged CC0 geometry (original GLBs retained); decorative, not verified local species.
let assets8Data={};
const assets8Cache={},assetDraws8={};
function placeAsset8(name,x,y,z,height,angle=0){let d=assets8Data[name];if(!d)return;if(!assets8Cache[name])assets8Cache[name]=d.groups.map(g=>{let o=meshPose015D3(g,0,name);const mat=g.material||'';if(/wood|bark/i.test(mat)){o.c='#806447';o.m.wind015D=false;o.m.style015D=5}else if(/leaf|leaves|green|grass/i.test(mat)){o.c=/dark/i.test(mat)?'#356438':'#528046';o.m.style015D=2;o.m.wind015D=!/rock/i.test(name)}if(/rock/i.test(name)){o.m.rock015D3=true;o.m.wind015D=false;o.m.style015D=5}return o});let scale=height/Math.max(.22,d.span[1]),before=stats015B.draws;for(const {m,c} of assets8Cache[name])mesh(m,x,y,z,scale,scale,scale,c,rotY(angle));if(stats015B.draws>before)assetDraws8[name]=(assetDraws8[name]||0)+1;}
window.assetStatus8=()=>({models:Object.fromEntries(Object.entries(assets8Data).map(([n,d])=>[n,d.tri])),drawn:{...assetDraws8},cached:Object.keys(assets8Cache)});

function decor015C2(zone){
 if(!['forest','mainland','town','beach','sea','reef',...asiaZonesD18].includes(zone))return;
 const sea=isSea(zone),low=S.quality==='low',limit=low?5:18;
 // Fixed 3m lattice with deterministic jitter; decorative, not educational models.
 let candidates=[];for(let ix=Math.max(0,Math.floor(S.x/3)-4);ix<=Math.min(Math.floor((fieldSizeD26(zone)-2.2)/3),Math.floor(S.x/3)+4);ix++)for(let iz=Math.max(0,Math.floor(S.z/3)-4);iz<=Math.min(Math.floor((fieldSizeD26(zone)-2.2)/3),Math.floor(S.z/3)+4);iz++){
  let seed=ix*103+iz*17+zone.length*19,x=ix*3+.65+1.5*rnd013(seed),z=iz*3+.65+1.5*rnd013(seed+17),dist=Math.hypot(x-S.x,z-S.z);if(dist>10||dist<.75||(!sea&&(Land.path(zone,x,z)||Land.hit(zone,x,z)||water27C(zone,x,z)||Math.hypot(x-5.85,z-6.55)<1.1))||(['beach','asia_coast'].includes(zone)&&z<3)||fieldEntriesD18(zone).some(e=>Math.hypot(e.x-x,e.z-z)<1.0)||Math.hypot(x-zones[zone].supply[0],z-zones[zone].supply[1])<1)continue;
  candidates.push({seed,x,z,dist});}
 candidates.sort((a,b)=>a.dist-b.dist);
 for(const {seed,x,z,dist} of candidates.slice(0,limit)){let type=sea?'rock':zone==='town'?'flower':['beach','asia_coast'].includes(zone)?(seed%3===0?'leaf':'rock'):(seed%4===0?'flower':seed%4===1?'rock':'leaf');let h=type==='rock'?.12+.10*rnd013(seed+3):.32+.38*rnd013(seed+3),r=meshData015C2[type].ratio;if(gl&&natureZonesG.has(zone)&&type==='rock'&&natureLogG(zone,x,z,dist,seed))continue;if(gl&&!low&&dist<6&&type==='leaf'&&['forest','mainland','asia_east','asia_southeast'].includes(zone)&&seed%4===2&&fernCountE<(S.quality==='high'?10:5)){fernE(x,z,h*1.5,seed*.41)}else if(gl&&!low&&dist<7&&seed%7===0&&type!=='flower'){let list=type==='rock'?['rockSmall','cliffRock']:['flatShort','grassSmall','bushLow','bushLarge','bushTiny'];let n=list[Math.floor(seed/7)%list.length];drawAsset9(n,x,.025,z,h/Math.max(.22,assets9Data[n]?.span[1]||1),seed*.41)}else if(gl&&!low&&dist<7&&seed%3===0){const list=type==='rock'?['rockLargeA','rockLargeC','mossRock2']:type==='flower'?['flowerMix','plant5']:['plant2','plant4','grassLarge','bushDetail'];placeAsset8(list[Math.floor(seed/3)%list.length],x,.025,z,h,seed*.41)}else if(gl&&!low&&dist<7&&seed%3!==0){let name=type==='rock'?'mossRock':type==='flower'?(seed%2?'flowerYellow':'flowerPurple'):['plant1','plant3','bush'][seed%3===1?0:Math.floor(seed/3)%2+1];drawImported015D3(name,x,.025,z,h/Math.max(.4,importedData015D3[name]?.span[1]||1),seed*.41)}else if(zone==='forest'&&type==='leaf'&&!low&&seed%2===0){mesh(detail015D2.fern,x,.025,z,h,h,h,'#4e8144',rotY(seed*.41));}else place015C2(type,x,.025,z,h*r[0],h,h*r[1],seed*.41,sea);}
}
window.assetStatus015C2=()=>({counts:{...assetDraws015C2},models:Object.fromEntries(Object.entries(assetMeshes015C2).map(([n,g])=>[n,g.reduce((s,x)=>s+x.m.count/3,0)]))});

// D22E original illustrative vegetation; not a botanical identification model.
function makeForestE(variant,lod){
 const bark=[],green=[],light=[];let seed=8519+variant*7919;
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const sub=(a,b)=>a.map((x,i)=>x-b[i]);
 function tri(out,a,b,c){let n=cross(sub(b,a),sub(c,a)),l=Math.hypot(...n);if(l<1e-8)return;for(let p of [a,b,c])out.push(...p,...n.map(x=>x/l))}
 function tube(points,radii){let K=lod===0?10:6, rings=points.map((p,i)=>{let t=norm(sub(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)])),u=norm(cross(t,Math.abs(t[1])>.9?[1,0,0]:[0,1,0])),v=cross(t,u);return Array.from({length:K},(_,k)=>p.map((x,j)=>x+radii[i]*(1+.08*Math.sin(k*2.4+i*.8))*(u[j]*Math.cos(k*2*Math.PI/K)+v[j]*Math.sin(k*2*Math.PI/K))))});for(let i=0;i<rings.length-1;i++)for(let k=0;k<K;k++){let j=(k+1)%K;tri(bark,rings[i][k],rings[i][j],rings[i+1][j]);tri(bark,rings[i][k],rings[i+1][j],rings[i+1][k])}}
 function leaf(p,a,len,out){let c=Math.cos(a),s=Math.sin(a),tilt=(r()-.5)*.6,w=len*(variant===1?.19:.26),P=(t,k)=>[p[0]+(t-.5)*len*c-k*s*w*Math.sin(Math.PI*t),p[1]+(t-.5)*len*tilt+len*.15*Math.sin(Math.PI*t)*(k===0?1:.4),p[2]+(t-.5)*len*s+k*c*w*Math.sin(Math.PI*t)];let steps=lod===0?4:2;for(let j=0;j<steps;j++){let t=j/steps,u=(j+1)/steps;for(let k of [-1,1]){let A=P(t,0),B=P(t,k),C=P(u,k),D=P(u,0);if(k===1){tri(out,A,B,C);tri(out,A,C,D)}else{tri(out,A,C,B);tri(out,A,D,C)}}}}
 let lean=variant===0?.09:variant===1?-.045:.035,wide=variant===1?.72:variant===2?1.13:1;
 tube([[0,0,0],[.015,.20,-.02],[lean*.6,.48,.01],[lean,.73,.025],[lean*.8,.97,0]],[.077,.057,.039,.022,.004]);
 for(let j=0;j<5;j++){let a=j*1.256+variant*.37,dx=Math.cos(a),dz=Math.sin(a);tube([[dx*.022,.18,dz*.022],[dx*.095,.075,dz*.095],[dx*.21,.009,dz*.21]],[.035,.026,.003])}
 let branches=lod===2?5:7;for(let j=0;j<branches;j++){let a=j*2.399+variant*.7,y=.41+j*.06,rad=(.23+.1*r())*wide*(1-j*.045),base=[lean*y,y,0],mid=[base[0]+Math.cos(a)*rad*.5,y+.16,Math.sin(a)*rad*.5],end=[base[0]+Math.cos(a)*rad,y+.26,Math.sin(a)*rad];tube([base,mid,end],[.024*(1-j*.055),.012,.003]);for(let k=0;k<(lod===2?2:3);k++){let b=a+(k-1)*.9,cl=[end[0]+Math.cos(b)*.10*wide,end[1]+.025+r()*.075,end[2]+Math.sin(b)*.10*wide];tube([end,cl],[.006,.0018]);let count=[34,16,9][lod];for(let i=0;i<count;i++){let t=r()*Math.PI*2,rr=Math.sqrt(r())*.13*wide;let p=[cl[0]+Math.cos(t)*rr,cl[1]+(r()-.5)*.16,cl[2]+Math.sin(t)*rr];leaf(p,r()*Math.PI*2,.068+r()*.052,r()<.72?green:light)}}}
 return {bark,green,light};
}
function makeFernE(){const dark=[],pale=[];function tri(out,a,b,c){let n=cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i])),l=Math.hypot(...n);if(l<1e-8)return;if(n[1]<0){[b,c]=[c,b];n=n.map(v=>-v)}for(const p of [a,b,c])out.push(...p,...n.map(v=>v/l))}for(let i=0;i<8;i++){let a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),len=.40+.08*Math.sin(i*2),P=(t,o=0,h=0)=>[dx*t*len-dz*o,.015+.39*Math.sin(t*Math.PI*.78)+h,dz*t*len+dx*o];for(let j=1;j<=10;j++){let t=j/11,span=.13*Math.sin(Math.PI*t)**.8;for(let side of [-1,1]){let A=P(t),B=P(t+.045,side*span*.60,.012),C=P(t+.11,side*span,.005),D=P(t+.095,side*span*.48,-.005),E=P(t+.075);tri(dark,A,B,C);tri(dark,A,C,E);tri(pale,E,C,D)}}}return {dark,pale}}
const treeVariantsE=Array.from({length:3},(_,variant)=>Array.from({length:3},(_,lod)=>Object.fromEntries(Object.entries(makeForestE(variant,lod)).map(([k,v])=>{let m=buffer(v);m.style015D=k==='bark'?5:2;m.wind015D=k!=='bark';return [k,m]}))));
const fernMeshesE=Object.fromEntries(Object.entries(makeFernE()).map(([k,v])=>{let m=buffer(v);m.style015D=2;m.wind015D=true;return [k,m]}));
let forestCount7=0,fernCountE=0,treeCountsE=[0,0,0];
function tree7(x,z,H,angle,lod=0){let variant=Math.min(2,Math.floor(rnd013(x*17+z*23)*3)),tree=treeVariantsE[variant][lod],wide=.94+.16*rnd013(x*13+z*31);let palettes=[['#68513d','#31643a','#699749'],['#71604a','#3c7040','#78a152'],['#62513d','#2d5d37','#608b43']];for(const [i,k] of ['bark','green','light'].entries())mesh(tree[k],x,0,z,H*wide,H,H*wide,palettes[variant][i],rotY(angle));treeCountsE[lod]++;if(lod===0)forestCount7++}
function fernE(x,z,h,angle){if(natureFernG(x,z,h,angle)){fernCountE++;return;}mesh(fernMeshesE.dark,x,.025,z,h,h,h,'#39683c',rotY(angle));mesh(fernMeshesE.pale,x,.025,z,h,h,h,'#67934b',rotY(angle));fernCountE++}
window.forestStatus7=()=>({draws:forestCount7,triangles:Object.values(treeVariantsE[0][0]).reduce((n,m)=>n+m.count/3,0)});
window.vegetationStatusE=()=>({variants:3,triangles:treeVariantsE.map(a=>a.map(b=>Object.values(b).reduce((n,m)=>n+m.count/3,0))),fernTriangles:Object.values(fernMeshesE).reduce((n,m)=>n+m.count/3,0),treeCounts:[...treeCountsE],ferns:fernCountE});

// D10: camera-only occlusion handling. Gameplay collision data is unchanged.
let camera10={eye:null,target:null,hidden:0,solid:0,far:0};
function rayBox10(a,b,lo,hi){let t0=0,t1=1;for(let i=0;i<3;i++){let d=b[i]-a[i];if(Math.abs(d)<1e-9){if(a[i]<lo[i]||a[i]>hi[i])return null;continue}let p=(lo[i]-a[i])/d,q=(hi[i]-a[i])/d;if(p>q)[p,q]=[q,p];t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1)return null}return t0}
const treeKind10=k=>['palm','tropical','pine','canopy','eucalyptus'].includes(k);
function treeOccludes10(x,z,h,kind='tropical',w=.34,d=.34){if(!camera10.eye||!camera10.target)return false;const a=camera10.target,b=camera10.eye,r=Math.max(w,d,.26)*.65+.18,H=h+.65,cr=kind==='palm'?H*.47:Math.max(.65,H*.48);let trunk=rayBox10(a,b,[x-r,0,z-r],[x+r,H,z+r]),crown=rayBox10(a,b,[x-cr,Math.max(.35,H*.45),z-cr],[x+cr,H*1.24,z+cr]);if(trunk!==null||crown!==null){camera10.hidden++;return true}return false}
function solveCamera10(zone,x,z,y,angle,sea){let museum=zone==='museum',k=humanScaleD26(zone),radius=museum?5.9:8.4;let target=[x,y+.83*k,z],desired=[x+Math.sin(angle)*radius,y+(museum?2.8:sea?4.2:4.5),z+Math.cos(angle)*radius],fraction=1,solid=0;if(isLand(zone)){for(const o of Land.visible(zone,x,z,12)){if(treeKind10(o.kind))continue;let pad=.21,top=o.h+(['house','clinic','lab'].includes(o.kind)?1.0:.15),hit=rayBox10(target,desired,[o.x-o.w/2-pad,0,o.z-o.d/2-pad],[o.x+o.w/2+pad,top,o.z+o.d/2+pad]);if(hit!==null){fraction=Math.min(fraction,Math.max(.08,hit-.045));solid++}fraction=Math.max(fraction,.42)}}let eye=desired.map((v,i)=>target[i]+(v-target[i])*fraction);if(fraction<.16)eye[1]=Math.max(eye[1],target[1]+.32);camera10={eye,target,hidden:0,solid,far:0};return eye}
window.cameraStatus10=()=>({...camera10,eye:camera10.eye?.slice(),target:camera10.target?.slice(),groundCover:grassDraws10});
// Small non-colliding blades; deterministic, batched by patch and bounded cache.
const grass10=new Map();let grassDraws10=0;
function groundCover10(zone){if(!['forest','mainland','amazon',...asiaZonesD18].includes(zone)||S.quality==='low')return;let ix=Math.floor(S.x/5),iz=Math.floor(S.z/5);for(let gx=Math.max(0,ix-1);gx<=Math.min(Math.ceil(fieldSizeD26(zone)/5)-1,ix+1);gx++)for(let gz=Math.max(0,iz-1);gz<=Math.min(Math.ceil(fieldSizeD26(zone)/5)-1,iz+1);gz++){let key=zone+':'+gx+':'+gz,m=grass10.get(key);if(!m){let v=[];for(let n=0;n<34;n++){let seed=gx*1733+gz*619+n*37+zone.length*13,x=.25+rnd013(seed)*4.5,z=.25+rnd013(seed+2)*4.5,wx=gx*5+x,wz=gz*5+z;if(Land.path(zone,wx,wz)||Land.hit(zone,wx,wz)||water27C(zone,wx,wz)||entries.some(e=>e.zone===zone&&Math.hypot(e.x-wx,e.z-wz)<.8)||Math.hypot(wx-zones[zone].supply[0],wz-zones[zone].supply[1])<.8)continue;for(let j=0;j<5;j++){let a=rnd013(seed+5+j)*6.283,h=.10+.17*rnd013(seed+22+j),r=.035+.035*rnd013(seed+30+j),dx=Math.cos(a),dz=Math.sin(a),p=[x+.13*dx,.015,z+.13*dz],q=[p[0]+r*dz,.015,p[2]-r*dx],s=[p[0]-r*dz,.015,p[2]+r*dx],u=[p[0]+dx*h*.42,h,p[2]+dz*h*.42],N=norm(cross(q.map((v,i)=>v-s[i]),u.map((v,i)=>v-s[i])));for(const P of [s,q,u])v.push(...P,...N)}}if(!v.length)continue;m=buffer(v);m.style015D=2;grass10.set(key,m);if(grass10.size>64){let k=grass10.keys().next().value,old=grass10.get(k);if(gl&&old.b){gl.deleteBuffer(old.b);perf8.uploaded--;perf8.bytes-=old.v.length*4;if(bound===old)bound=null;}perf8.allocated--;grass10.delete(k)}}else{grass10.delete(key);grass10.set(key,m)}mesh(m,gx*5,0,gz*5,1,1,1,(zone==='amazon'||zone==='asia_southeast')?'#4c7840':'#648a46');grassDraws10++}}

const floorD20=new Map();let floorDrawD20=0,floorTriD20=0;
function fieldDetailD20(zone,t){floorDrawD20=0;floorTriD20=0;if(!gl||S.quality==='low'||zone==='museum')return;
 const coast=['beach','asia_coast'].includes(zone),sea=isSea(zone),town=zone==='town',forest=!coast&&!sea&&!town;
 const gx=Math.floor(S.x/8),gz=Math.floor(S.z/8),radius=S.quality==='high'?1:0;
 for(let ix=Math.max(0,gx-radius);ix<=Math.min(Math.ceil(fieldSizeD26(zone)/8)-1,gx+radius);ix++)for(let iz=Math.max(0,gz-radius);iz<=Math.min(Math.ceil(fieldSizeD26(zone)/8)-1,gz+radius);iz++){
 const key=zone+':'+ix+':'+iz;let groups=floorD20.get(key);if(!groups){const vs=[[],[],[]],ox=ix*8,oz=iz*8,nearEntriesD23D=fieldEntriesD18(zone).filter(e=>e.x>=ox-1.2&&e.x<=ox+9.2&&e.z>=oz-1.2&&e.z<=oz+9.2);
 function tri(g,A,B,C){let n=cross(B.map((v,i)=>v-A[i]),C.map((v,i)=>v-A[i])),l=Math.hypot(...n);if(l<1e-8)return;if(n[1]<0){[B,C]=[C,B];n=n.map(x=>-x)}for(const p of [A,B,C])vs[g].push(...p,...n.map(x=>x/l))}
 for(let i=0;i<95;i++){let seed=ix*7919+iz*3371+i*71+zone.length*173,x=.15+7.7*rnd013(seed),z=.15+7.7*rnd013(seed+3),wx=ox+x,wz=oz+z;if(wx>fieldSizeD26(zone)-.5||wz>fieldSizeD26(zone)-.5||Math.hypot(wx-5,wz-5)<1.2||Math.hypot(wx-5.85,wz-6.55)<1.2||Math.hypot(wx-zones[zone].supply[0],wz-zones[zone].supply[1])<1.1||nearEntriesD23D.some(e=>Math.hypot(wx-e.x,wz-e.z)<1.2)||(!sea&&(Land.hit(zone,wx,wz)||Land.path(zone,wx,wz)||water27C(zone,wx,wz)))||(sea&&Ocean.hit(wx,wz,0))||(coast&&wz<2.3))continue;
 let a=rnd013(seed+5)*6.283,c=Math.cos(a),s=Math.sin(a),len=.11+rnd013(seed+7)*.19,w=.035+rnd013(seed+8)*.055;
 if(forest||town){let P=(u,v,y)=>[x+u*c-v*s,y,z+u*s+v*c];let y=.024,tip=P(len,0,y+.025),base=P(-len*.4,0,y),mid=P(len*.35,0,y+.045);tri(i%3,base,P(len*.25,-w,y),mid);tri(i%3,mid,P(len*.25,-w,y),tip);tri(i%3,base,mid,P(len*.25,w,y));tri(i%3,mid,tip,P(len*.25,w,y));
 if(forest&&i%8===0){for(let j=0;j<7;j++){let b=a+j*.897,dx=Math.cos(b),dz=Math.sin(b);let h=.18+.17*rnd013(seed+j+10);for(let k=0;k<4;k++){let t0=k/4,t1=(k+1)/4,pp=t=>[x+dx*t*.42,.025+h*Math.sin(t*Math.PI*.8),z+dz*t*.42],m=pp(t0),n=pp(t1),r=.055*Math.sin(Math.PI*(t0+.12));tri(2,m,[n[0]-dz*r,n[1]-.018,n[2]+dx*r],n);tri(2,m,n,[n[0]+dz*r,n[1]-.018,n[2]-dx*r])}}}
 }else{let P=(u,v,y)=>[x+u*c-v*s,y,z+u*s+v*c],y=.018+rnd013(seed+8)*.01;tri(i%3,P(-len,0,y),P(0,w,y),P(len,0,y+.01));tri(i%3,P(-len,0,y),P(len,0,y+.01),P(0,-w,y));}}
 groups=vs.map(v=>v.length?buffer(v):null);floorD20.set(key,groups);if(floorD20.size>36){let oldKey=floorD20.keys().next().value;for(const m of floorD20.get(oldKey)){if(!m)continue;if(m.b){gl.deleteBuffer(m.b);perf8.uploaded--;perf8.bytes-=m.v.length*4;if(bound===m)bound=null;}perf8.allocated--;}floorD20.delete(oldKey);}}
 else {floorD20.delete(key);floorD20.set(key,groups)}
 const colors=zone==='mainland'?['#a6855d','#806041','#6b8c4d']:forest?['#9c7950','#705d40','#51834c']:town?['#a6ad8c','#c4b59c','#778d60']:coast?['#c7a66e','#edcf97','#b99b75']:['#b8aa80','#d1c79a','#96ab95'];groups.forEach((m,i)=>{if(m){mesh(m,ix*8,0,iz*8,1,1,1,colors[i]);floorDrawD20++;floorTriD20+=m.count/3}});
 }
}
window.fieldDetailStatusD20=()=>({draws:floorDrawD20,triangles:floorTriD20,cache:floorD20.size,cap:36});

function landscape(zone,t){
 if(zone==='amazon')mesh(A006['ground-riveropen'],6,.025,.46,12,1,.85,'#527c70');
 if(['beach','asia_coast'].includes(zone))mesh(A006['ground-riveropen'],6,.04,1,12,1,2.2,'#3ca3bf');
 
 for(const o of Land.visible(zone,S.x,S.z,S.quality==='low'?13:20).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z))){const {x,z,w,d,h,kind}=o,dist10=Math.hypot(x-S.x,z-S.z);if(kind==='log'||kind==='mrock'||kind==='stump')continue;if(treeKind10(kind)&&treeOccludes10(x,z,h,kind,w,d))continue;if(dist10>=10){if(treeKind10(kind)){camera10.far++;if(kind==='palm'){let H=h+.55,r=meshData015C2.palm.ratio;place015C2('palm',x,0,z,H*r[0],H,H*r[1],x*.29+z*.13)}else{let H=h+.65,r=meshData015C2.tree.ratio;if(gl&&S.quality!=='low'&&['forest','mainland','asia_east','asia_southeast'].includes(zone))tree7(x,z,H,x*.29+z*.13,2);else place015C2('tree',x,0,z,H*r[0],H,H*r[1],x*.29+z*.13)}}else if(['house','clinic','lab'].includes(kind)){box(x,h/2,z,w,h,d,'#b9c4ad');mesh(roof013,x,h,z,w+.18,.65,d+.18,'#9d7158')}else if(kind==='rock'){if(gl&&S.quality!=='low'&&['forest','mainland','asia_east','asia_southeast'].includes(zone))mossRockF(x,z,w,h,d);else mesh(A006['cliff-corner-rock'],x,0,z,w*5,h,d*5,'#8e9e91')}continue}
 if(['house','clinic','lab'].includes(kind)){if(zone==='town'&&townHouse9(o,t))continue;const c=kind==='house'?'#e7d4ad':'#cbded8';box(x,h/2,z,w,h,d,c);if(kind==='house'){if(zone==='town'){roof015D2(x,h,z,w+.26,.72,d+.26);if(S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<12)stoneWall015D2(x,.025,z+d/2+.014,w,.22*h);}else mesh(roof013,x,h,z,w+.26,.72,d+.26,'#ae654e');box(x,h-.025,z,w+.26,.07,d+.26,'#80513f');if(zone==='town'&&S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<9){for(const a of [-.33,.33]){box(x+a*w,h*.65,z+d/2+.037,.36,.36,.025,'#644b37');for(let j=0;j<3;j++)box(x+a*w-.11+j*.11,h*.65,z+d/2+.061,.025,.31,.022,'#b39468')}box(x,.62,z+d/2+.16,.66,.07,.32,'#79583b');for(const a of [-.35,.35])box(x+a,.30,z+d/2+.27,.055,.58,.055,'#6f513a')}}else{box(x,h+.08,z,w+.23,.16,d+.23,'#527c79');box(x,h+.18,z,w+.07,.08,d+.07,'#739895')}box(x,.3,z+d/2+.01,.35,.6,.035,'#63584c');for(const a of [-.33,.33])box(x+a*w,h*.65,z+d/2+.025,.28,.3,.04,'#547c8b');if(kind!=='house'){box(x,h+.37,z,.6,.36,.10,'#f3efe4');box(x,h+.37,z+.06,.09,.24,.025,'#bf5550');box(x,h+.37,z+.06,.24,.09,.025,'#bf5550')}}
 else if((zone==='forest'||zone==='asia_southeast'||['beach','asia_coast'].includes(zone))&&kind==='palm'){shadowAt013(x,z,.8,.6,zone);let H=h+.55,r=meshData015C2.palm.ratio;if(gl&&S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<10){let n=Math.abs(Math.floor(x*3+z*5))%5;if(n<3)placeAsset8(['palmLong','palmShort','palmIsland'][n],x,0,z,H,x*.29+z*.13);else{let name=n===3?'palmTall':'palmBent';drawImported015D3(name,x,0,z,H/(importedData015D3[name]?.span[1]||1),x*.29+z*.13)}}else place015C2('palm',x,0,z,H*r[0],H,H*r[1],x*.29+z*.13);}
 else if(['forest','mainland','asia_east','asia_southeast'].includes(zone)&&['tropical','canopy','pine'].includes(kind)){shadowAt013(x,z,.8,.6,zone);let H=h+.65,r=meshData015C2.tree.ratio;if(kind!=='pine'&&drawIslandTreeI(x,z,H,x*.29+z*.13)){}else if(gl&&S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<9&&forestCount7<(S.quality==='high'?6:3))tree7(x,z,H,x*.29+z*.13);else if(gl&&S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<15)tree7(x,z,H,x*.29+z*.13,1);else if(gl&&S.quality!=='low'&&['forest','mainland','asia_east','asia_southeast'].includes(zone)&&treeCountsE[2]<14)tree7(x,z,H,x*.29+z*.13,2);else place015C2('tree',x,0,z,H*r[0],H,H*r[1],x*.29+z*.13);if(S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<10)mesh(detail015D2.roots,x,0,z,w*.94,Math.min(.95,h*.36),d*.94,'#75634c',rotY(x*.29));}
 else if(kind==='rock'){if(gl&&S.quality!=='low'&&dist10>=6&&['forest','mainland','asia_east','asia_southeast'].includes(zone))mossRockF(x,z,w,h,d);else if(!natureRockG(x,z,w,h,d))rockDraw11(x,z,w,h,d);}
 else {shadowAt013(x,z,.8,.6,zone);limb([x,0,z],[x,h,z],.24,'#846346');if(kind==='palm'){for(let j=0;j<7;j++){const a=j*2*Math.PI/7;mesh(palm013,x,h,z,1,1,1,j%2?'#72a353':'#4c8b48',rotY(a));}ball(x,h-.06,z,.28,.25,.26,'#8d7146')}else if(kind==='eucalyptus'){ball(x,h+.1,z,1.05,.72,1.02,'#779060');ball(x+.22,h+.42,z,.78,.62,.75,'#96a378')}else if(kind==='canopy'){ball(x,h+.15,z,1.85,1.0,1.7,'#35664b');ball(x-.35,h+.42,z,1.35,.76,1.25,'#4e8552');limb([x+.45,h,z],[x+.5,.25,z+.18],.035,'#557650')}else if(kind==='pine'){for(let j=0;j<3;j++)ball(x,h-.4+j*.32,z,1.3-j*.28,.66,1.3-j*.28,['#356346','#487a4c','#669459'][j])}else{ball(x,h+.15,z,1.45,1.1,1.4,'#39764b');ball(x-.23,h+.5,z,1.05,.75,1,'#598f51');if(S.quality!=='low'){ball(x+.48,h+.15,z+.18,.87,.69,.87,'#497f45');ball(x-.37,h+.12,z-.32,.85,.66,.80,'#54894c')}}}}
}
// No.015-D4 offline Smithsonian scan derivatives; source GLBs retained.
let scanData015D4={};
let scans015D4={},scanDraws015D4=0,scanTriangles015D4=0,scanNames015D4=[];
let wildData015D6={};




let wildDraws015D6=0,wildDrawNames015D6=[],coralDrawNames015D6=[];
function scanBytes015D4(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
let wildTickD14=0;const wildUsedD14={};
function ensureWildD14(key){wildUsedD14[key]=++wildTickD14;if(scans015D4[key])return true;const keys=Object.keys(scans015D4).filter(k=>k.startsWith('wild-'));if(keys.length>=3){const victim=keys.filter(k=>scans015D4[k].ready||scans015D4[k].error).sort((a,b)=>(wildUsedD14[a]||0)-(wildUsedD14[b]||0))[0]||keys.sort((a,b)=>(wildUsedD14[a]||0)-(wildUsedD14[b]||0))[0];if(!victim)return false;const v=scans015D4[victim];delete scans015D4[victim];delete wildUsedD14[victim];for(const g of v.groups){gl.deleteBuffer(g.vb);gl.deleteBuffer(g.eb)}for(const tx of v.textures)if(tx)gl.deleteTexture(tx);bound=null;}initScans015D4([key]);return !!scans015D4[key]}
window.wildCacheD14=()=>({cached:Object.keys(scans015D4).filter(k=>k.startsWith('wild-')),cap:3});
function initScans015D4(names=scanNames015D4){if(!gl)return;for(const name of names){if(scans015D4[name])continue;const d=scanData015D4[name],s=scans015D4[name]={ready:false,loaded:0,error:null,groups:[],textures:[]};try{for(const g of d.groups){let b=scanBytes015D4(g.v),v=new DataView(b.buffer),f=new Float32Array(g.vertices*12);for(let i=0;i<g.vertices;i++){let o=i*17,k=i*12;for(let j=0;j<3;j++){f[k+j]=v.getInt16(o+j*2,true)/32760;f[k+3+j]=v.getInt8(o+6+j)/127;f[k+8+j]=v.getInt8(o+9+j)/127;}f[k+6]=v.getUint16(o+13,true)/65535*(g.uvScale?.[0]??1)+(g.uvOffset?.[0]??0);f[k+7]=v.getUint16(o+15,true)/65535*(g.uvScale?.[1]??1)+(g.uvOffset?.[1]??0);f[k+11]=v.getInt8(o+12)/127;}let ib=scanBytes015D4(g.i),id=new DataView(ib.buffer),idx=new Uint16Array(ib.length/2);for(let i=0;i<idx.length;i++)idx[i]=id.getUint16(i*2,true);let vb=gl.createBuffer(),eb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);s.groups.push({vb,eb,count:idx.length});}d.maps.forEach((src,i)=>{let tx=gl.createTexture();s.textures[i]=tx;let img=new Image();img.onload=()=>{if(scans015D4[name]!==s)return;try{if(!gl||gl.isContextLost())throw Error('context lost');gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,d.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,d.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);if(name.startsWith("island-i-")||d28fMipEligible28G(name,img.width,img.height)){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);if(gl.getError()!==gl.NO_ERROR)throw Error('texture upload');s.loaded++;s.ready=s.loaded===3&&!s.error;}catch(e){s.error=String(e);s.ready=false}finally{if(gl){gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl.activeTexture(gl.TEXTURE0)}}};img.onerror=()=>{s.error='Texture decode failed';s.ready=false};img.src='data:'+(d.mime||'image/webp')+';base64,'+src;});}catch(e){s.error=String(e)}}bound=null;}
function drawScan015D4(name,x,y,z,scale,angle){if(!name)return false;const d=scanData015D4[name],s=scans015D4[name];const wild=name.startsWith('wild-');if(!gl||!s?.ready||S.quality==='low'||(wild?wildDraws015D6>=1:scanDraws015D4>=(S.quality==='high'?3:2)))return false;const translucent7=name==='wild-jelly';if(translucent7){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}gl.uniform1f(loc.alpha7,translucent7?.48:1);gl.uniform1f(loc.scan4,d.occlusion_declared===false?2:1);gl.uniform1f(loc.wildMotion6,motionMode27C(name.slice(5),Math.hypot(x-S.x,z-S.z)<2.6));try{gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,scale,scale,scale);gl.uniformMatrix3fv(loc.rotation,false,rotY(angle));gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,d.rough);gl.uniform1f(loc.metallic,d.metal);s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});for(const g of s.groups){gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;if(!wild)scanTriangles015D4+=g.count/3}if(wild){wildDraws015D6++;wildDrawNames015D6.push(name.slice(5))}else{scanDraws015D4++;coralDrawNames015D6.push(name)}return true}finally{if(translucent7){gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE)}gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.wildMotion6,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}}
window.scanStatus015D4=()=>({draws:scanDraws015D4,drawn:[...coralDrawNames015D6],triangles:scanTriangles015D4,models:Object.fromEntries(scanNames015D4.map(n=>[n,{tri:scanData015D4[n].tri,loaded:scans015D4[n]?.loaded||0,ready:!!scans015D4[n]?.ready,error:scans015D4[n]?.error||null}]))});
function d26InitScans(){scanNames015D4=Object.keys(scanData015D4).filter(n=>!n.startsWith('wild-')&&!n.startsWith('d28f-')).sort();initScans015D4(scanNames015D4)}
function d26InitWild(){Object.assign(scanData015D4,Object.fromEntries(Object.entries(wildData015D6).map(([k,d])=>['wild-'+k,d])))}
let natureDataG={};
// D22-G: three offline Poly Haven model families; reuse the existing indexed PBR loader.
let islandTreeI={};
// D22-I A: one high-detail coastal broadleaf, only near tropical/canopy trees in high mode.
let islandTreeIB={};

let islandDrawI=0,islandVariantIB=null;
function drawIslandTreeI(x,z,H,angle){
 // D28-J: superseded by drawTreesJ (the D22-I leaf atlas has no alpha channel).
 if(true)return false;
 if(!gl||previewMode||S.quality!=='high'||!['forest','asia_southeast'].includes(S.zone)||islandDrawI>=1||Math.hypot(x-S.x,z-S.z)>7)return false;
 const variant=(Math.abs(Math.floor(x*31+z*17))%2===0)?'02':'01';const tree=variant==='02'?islandTreeIB:islandTreeI;if(!Object.keys(tree).length)return false;const prefix='island-i-'+variant+'-';const names=Object.keys(tree).map(k=>prefix+k);
 for(const [k,d] of Object.entries(tree)){const key=prefix+k;if(!scans015D4[key]){scanData015D4[key]=d;initScans015D4([key]);}}
 if(!names.every(k=>scans015D4[k]?.ready))return false;
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.wildMotion6,0);
 try{gl.uniform3f(loc.pos,x,0,z);gl.uniform3f(loc.sz,H*.84,H,H*.84);gl.uniformMatrix3fv(loc.rotation,false,rotY(angle));gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,1);gl.uniform1f(loc.metallic,0);
 for(const k of names){gl.uniform1f(loc.surfaceD,k.endsWith("-leaves")?2:0);const s=scans015D4[k],g=s.groups[0];s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;}
 islandDrawI++;islandVariantIB=variant;return true;
 }finally{gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}
}
window.islandStatusI=()=>({draws:islandDrawI,variant:islandVariantIB,parts:Object.fromEntries(Object.entries(islandVariantIB==='02'?islandTreeIB:islandTreeI).map(([k,d])=>[k,{tri:d.groups[0].tri,ready:!!scans015D4['island-i-'+(islandVariantIB||'01')+'-'+k]?.ready,error:scans015D4['island-i-'+(islandVariantIB||'01')+'-'+k]?.error||null}]))});



/* D28-J: rigged barracuda. 5 joints, 4 animated joints, 49 keyframes over a 2 s loop,
   skinned in the vertex shader with five bone matrices (CPU-computed, two float
   arrays per frame). The static D28-F barracuda is replaced by this one in the sea. */
let BARRA28J=null,barraState='idle',barraTries=0,barraGpu=null,barraDraws=0,barraTri=0;
const BARRA_JOINTS=5;
function barraIdentity(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}
function barraMul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o}
function barraUpload(){
 if(!gl||!BARRA28J||barraGpu)return !!barraGpu;
 const d=BARRA28J,gpu={groups:[],tex:[],ib:[]};
 for(const g of d.groups){
  const bytes=atob(g.v),raw=new Uint8Array(bytes.length);
  for(let i=0;i<bytes.length;i++)raw[i]=bytes.charCodeAt(i);
  const dv=new DataView(raw.buffer),f=new Float32Array(g.vertices*20);
  for(let i=0;i<g.vertices;i++){
   const o=i*25,k=i*20;
   f[k]=dv.getInt16(o,true)/32760;f[k+1]=dv.getInt16(o+2,true)/32760;f[k+2]=dv.getInt16(o+4,true)/32760;
   f[k+3]=dv.getInt8(o+6)/127;f[k+4]=dv.getInt8(o+7)/127;f[k+5]=dv.getInt8(o+8)/127;
   f[k+6]=dv.getUint16(o+13,true)/65535;f[k+7]=dv.getUint16(o+15,true)/65535;
   f[k+8]=dv.getInt8(o+9)/127;f[k+9]=dv.getInt8(o+10)/127;f[k+10]=dv.getInt8(o+11)/127;f[k+11]=dv.getInt8(o+12)/127;
   f[k+12]=dv.getUint8(o+17);f[k+13]=dv.getUint8(o+18);f[k+14]=dv.getUint8(o+19);f[k+15]=dv.getUint8(o+20);
   f[k+16]=dv.getUint8(o+21)/255;f[k+17]=dv.getUint8(o+22)/255;f[k+18]=dv.getUint8(o+23)/255;f[k+19]=dv.getUint8(o+24)/255;
  }
  const ib=atob(g.i),idx=new Uint16Array(ib.length/2);
  for(let i=0;i<idx.length;i++)idx[i]=ib.charCodeAt(2*i)|(ib.charCodeAt(2*i+1)<<8);
  const vb=gl.createBuffer(),eb=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
  gpu.groups.push({vb,eb,count:idx.length,lod:g.lod});
 }
 d.maps.forEach(src=>{const tx=gl.createTexture();const img=new Image();
  img.onload=()=>{try{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tx);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  }catch(e){barraGpu.error=String(e)}finally{gl&&gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.BROWSER_DEFAULT_WEBGL);gl&&gl.activeTexture(gl.TEXTURE0)}};
  img.onerror=()=>{gpu.error='texture decode'};img.src='data:'+(d.mime||'image/jpeg')+';base64,'+src;gpu.tex.push(tx)});
 for(let k=0;k<BARRA_JOINTS;k++){const m=barraIdentity();m[12]=-d.joints[k*3];m[13]=-d.joints[k*3+1];m[14]=-d.joints[k*3+2];gpu.ib.push(m)}
 barraGpu=gpu;return true;
}
function barraLoad(){
 if(BARRA28J||barraState==='loading')return;
 if(typeof document==='undefined'||!document.createElement)return;
 barraState='loading';
 const s=document.createElement('script');s.src='data/barracuda28j.js';s.async=false;
 s.onload=()=>{barraState=BARRA28J?'ready':'failed';bound=null};
 s.onerror=()=>{barraState='failed';if(++barraTries<3)setTimeout(barraLoad,3200)};
 document.body.appendChild(s);
}
window.addEventListener('load',()=>setTimeout(barraLoad,3400));
/* bone matrices for the swim loop: 5 joints chained along the body, 4 of them animated */
function barraBones(t,phase){
 const d=BARRA28J,frames=d.keys,frame=((t*0.0005+phase)%1)*frames;
 const i0=Math.floor(frame)%frames,i1=(i0+1)%frames,f=frame-Math.floor(frame);
 const out=new Float32Array(80);
 let world=barraIdentity();
 for(let k=0;k<BARRA_JOINTS;k++){
  const local=barraIdentity();local[14]=d.restLocal[k];
  if(k>0){
   const tr=d.tracks[k-1];
   const y0=tr[i0*4+1],y1=tr[i1*4+1];
   const a0=2*Math.asin(Math.max(-1,Math.min(1,y0))),a1=2*Math.asin(Math.max(-1,Math.min(1,y1)));
   const ang=a0+(a1-a0)*f,c=Math.cos(ang),s=Math.sin(ang);
   local[0]=c;local[2]=-s;local[8]=s;local[10]=c;
  }
  world=barraMul(world,local);
  const bm=barraMul(world,barraGpu.ib[k]);
  for(let j=0;j<16;j++)out[k*16+j]=bm[j];
 }
 return out;
}
let barraShowJ=null;
window.barracudaShowcaseJ=(size,dist)=>{barraShowJ={size:size||1.2,dist:dist||3};return true};
window.barracudaShowcaseOffJ=()=>{barraShowJ=null};
function drawBarracudaJ(zone,t){
 if(!gl||previewMode||S.quality==='low'||!BARRA28J||!barraUpload())return 0;
 let items;
 if(barraShowJ){
  const a=typeof viewYaw27C==='function'?viewYaw27C():0;
  items=[{x:S.x-Math.sin(a)*barraShowJ.dist,z:S.z-Math.cos(a)*barraShowJ.dist,h:barraShowJ.size,a:0,dist:0,near:9,phase:0,floor:'swim'}];
 }else{
  const list=d28fBuckets28G(plan28F(zone),zone,t).filter(([b])=>b==='barracuda');
  if(!list.length)return 0;
  items=list[0][1];
 }
 const d=BARRA28J;
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);
 gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.wildMotion6,0);gl.uniform3f(loc.color,1,1,1);
 gl.uniform1f(loc.roughness,d.rough||.7);gl.uniform1f(loc.metallic,d.metal||.1);
 gl.uniform1f(loc.leafAlphaH,0);gl.uniform1f(loc.alphaCut,0);
 gl.enableVertexAttribArray(j4Loc);gl.enableVertexAttribArray(w4Loc);
 d.tex=barraGpu.tex;
 let drawn=0;
 try{
  gl.uniform1f(loc.skinD,1);
  for(const it of items){
   const y=barraShowJ?((Number.isFinite(S.y)?S.y:0)+1.0):d28fY(it,t),h=it.h,lod=it.dist<=it.near?0:1;
   gl.uniform3f(loc.pos,it.x,y,it.z);gl.uniform3f(loc.sz,h,h,h);
   gl.uniformMatrix3fv(loc.rotation,false,rotY(it.a));
   gl.uniformMatrix4fv(loc.bones,false,barraBones(t,it.phase||0));
   barraGpu.tex.forEach((tx,i)=>{if(!tx)return;gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tx)});
   for(const g of barraGpu.groups){
    if(g.lod!==lod&&barraGpu.groups.some(x=>x.lod===lod))continue;
    gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
    for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32],[j4Loc,4,48],[w4Loc,4,64]]){
     gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,80,o);
    }
    gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);
    stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;barraDraws++;barraTri+=g.count/3;
   }
   drawn++;
  }
 }finally{
  gl.uniform1f(loc.skinD,0);gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.wildMotion6,0);gl.uniform1f(loc.windD,0);
  gl.disableVertexAttribArray(j4Loc);gl.disableVertexAttribArray(w4Loc);
  gl.vertexAttrib4f(j4Loc,0,0,0,0);gl.vertexAttrib4f(w4Loc,0,0,0,0);
  gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);
  gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);
  gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;
 }
 return drawn;
}
window.barracudaStatusJ=()=>({state:barraState,loaded:!!BARRA28J,gpu:!!barraGpu,draws:barraDraws,
 tri:barraTri,joints:BARRA28J?BARRA28J.joints.length/3:0,
 animated:BARRA28J?BARRA28J.animatedJoints:[],keys:BARRA28J?BARRA28J.keys:0,
 duration:BARRA28J?BARRA28J.duration:0,lods:barraGpu?barraGpu.groups.map(g=>[g.lod,g.count/3]):[],
 error:(barraGpu&&barraGpu.error)||null});

/* D28-J: island tree and jacaranda (user-supplied CC0 models, 512 px source).
   The GLBs declared their leaf material BLEND but shipped an RGB JPEG base colour,
   so every leaf card drew as an opaque rectangle. The D28-J payload carries a rebuilt
   alpha channel (background flooded out, colour un-multiplied) and is alpha-tested
   here. Own residency: the two trees are six parts and stay out of the D28-F cap. */
const D28J_PARTS={islandTree:['d28j-islandTree-body','d28j-islandTree-branches','d28j-islandTree-leaves'],
 jacaranda:['d28j-jacaranda-trunk','d28j-jacaranda-branches','d28j-jacaranda-leaves']};
let D28J_LOADED=0,D28J_TRIES=0,treeDrawJ=0,treesDrawnJ={};
function d28jReady(){return typeof scanData015D4!=='undefined'&&!!scanData015D4['d28j-islandTree-leaves']}
function d28jLoad(){
 if(D28J_LOADED)return;
 const s=document.createElement('script');s.src='data/models28j.js';s.async=false;
 s.onload=()=>{D28J_LOADED=Date.now();bound=null};
 s.onerror=()=>{if(++D28J_TRIES<3)setTimeout(d28jLoad,3200)};
 document.body.appendChild(s);
}
function d28jQuiet(){
 if(D28J_LOADED||document.hidden||previewMode||!gl)return false;
 if(typeof busy!=='undefined'&&busy)return false;
 if(typeof $==='function'&&$('quickMenu')&&!$('quickMenu').hidden)return false;
 if(typeof d26Pending!=='undefined'&&(d26Pending.length>0||d26Busy))return false;
 if(typeof D28F_LOADED!=='undefined'&&!D28F_LOADED)return false;
 return true;
}
function d28jWait(){setTimeout(()=>{if(D28J_LOADED)return;if(!d28jQuiet())return d28jWait();d28jLoad()},2600)}
window.addEventListener('load',d28jWait);
/* deterministic tree spots: on open ground, off the paths, away from the spawn */
const treePlanJ={};
function treesPlanJ(zone){
 if(treePlanJ[zone])return treePlanJ[zone];
 let out=[];
 if(zone==='forest'){
  const wants=[['islandTree',11,8,5.4],['jacaranda',18,13,6.5],['islandTree',25,7,5.8]];
  for(const [b,x,z,h] of wants)out.push({bundle:b,x,z,h});
 }else if(zone==='town'){out.push({bundle:'jacaranda',x:11,z:12,h:6.2})}
 else if(zone==='asia_southeast'){for(const [x,z,h] of [[14,10,5.6],[22,17,6.4],[32,24,5.2],[45,36,6.1]])out.push({bundle:'islandTree',x,z,h})}
 else if(zone==='asia_coast'){out.push({bundle:'islandTree',x:16,z:12,h:4.8})}
 for(const o of out){
  let best=null,bd=1e9;
  for(let r=0;r<=6&&!best;r+=1.5)for(let a=0;a<12;a++){
   const x=o.x+Math.cos(a*.5236)*r,z=o.z+Math.sin(a*.5236)*r;
   if(d28fFree(zone,x,z)){const d=Math.hypot(x-o.x,z-o.z);if(d<bd){bd=d;best=[x,z]}}
  }
  if(best){o.x=best[0];o.z=best[1];o.a=(o.x*1.7+o.z*.9)%6.283}else o.skip=true;
 }
 return (treePlanJ[zone]=out.filter(o=>!o.skip));
}
function ensureTreeJ(bundle,t){
 const parts=D28J_PARTS[bundle],now=performance.now();
 if(!parts.every(k=>scanData015D4[k]))return false;
 if(!parts.every(k=>scans015D4[k]?.ready)){
  if(t-(treesDrawnJ.uploadAt||0)>900){treesDrawnJ.uploadAt=t;const next=parts.find(k=>!scans015D4[k]);if(next)initScans015D4([next])}
  return false;
 }
 return true;
}
let treeShowJ=null;
window.treeShowcaseJ=(bundle,size,dist)=>{if(!D28J_PARTS[bundle])return false;treeShowJ={bundle,size:size||3,dist:dist||6};return true};
window.treeShowcaseOffJ=()=>{treeShowJ=null};
function treeItemsJ(zone){
 if(!treeShowJ)return treesPlanJ(zone);
 const a=typeof viewYaw27C==='function'?viewYaw27C():0;
 return [{bundle:treeShowJ.bundle,x:S.x-Math.sin(a)*treeShowJ.dist,z:S.z-Math.cos(a)*treeShowJ.dist,h:treeShowJ.size,a:0,dist:1}];
}
function drawTreesJ(zone,t){
 if(!gl||previewMode||S.quality==='low'||!d28jReady())return 0;
 let drawn=0;
 const nearest=treeItemsJ(zone).map(it=>({...it,distanceD29B:Math.hypot(it.x-S.x,it.z-S.z)})).filter(it=>it.distanceD29B<=(S.quality==='high'?34:25)).sort((a,b)=>a.distanceD29B-b.distanceD29B).slice(0,S.quality==='high'?4:2);
 for(const it of nearest){
  const dist=Math.hypot(it.x-S.x,it.z-S.z);
  if(dist>34)continue;
  if(!ensureTreeJ(it.bundle,t))continue;
  const parts=D28J_PARTS[it.bundle];
  const lod=dist<=(S.quality==='high'?16:10)?0:1;
  // the payload is centred on its bounding box, so lift the tree by half its height
  const bs=(scanData015D4[parts[0]]&&scanData015D4[parts[0]].bspan)||[1,1,1];
  const y=groundY27C(zone,it.x,it.z)+bs[1]*it.h*.5+.01;
  gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.rockMix,0);
  gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.roughness,1);gl.uniform1f(loc.metallic,0);
  gl.uniform3f(loc.pos,it.x,y,it.z);gl.uniform3f(loc.sz,it.h,it.h,it.h);
  gl.uniformMatrix3fv(loc.rotation,false,rotY(it.a));
  gl.uniform1f(loc.windD,.05);gl.uniform1f(loc.wildMotion6,4.8);
  try{
   for(const p of parts){
    const s=scans015D4[p],d=scanData015D4[p],leaf=d.leaf===true;
    gl.uniform1f(loc.surfaceD,leaf?2:0);
    gl.uniform1f(loc.leafAlphaH,leaf?2:0);gl.uniform1f(loc.alphaCut,0);
    if(leaf){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
    else{gl.depthMask(true);gl.disable(gl.BLEND)}
    s.textures.forEach((tx,i)=>{if(!tx)return;gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,tx)});
    const n0=lod===0?0:(d.lods&&d.lods[0])||d.groups.length,n1=lod===0?((d.lods&&d.lods[0])||d.groups.length):d.groups.length;
    for(let gi=n0;gi<n1;gi++){
     const g=s.groups[gi];if(!g)continue;
     gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
     for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
     gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);
     stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;treeDrawJ++;
    }
   }
   drawn++;treesDrawnJ[it.bundle]=(treesDrawnJ[it.bundle]||0)+1;
  }finally{
   gl.depthMask(true);gl.disable(gl.BLEND);
   gl.uniform1f(loc.leafAlphaH,0);gl.uniform1f(loc.alphaCut,0);gl.uniform1f(loc.surfaceD,0);
   gl.uniform1f(loc.windD,0);gl.uniform1f(loc.wildMotion6,0);gl.uniform1f(loc.scan4,0);
   gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);
   gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);
   gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;
  }
 }
 return drawn;
}
window.treesStatusJ=()=>({loaded:!!D28J_LOADED,tries:D28J_TRIES,draws:treeDrawJ,
 ready:Object.fromEntries(Object.entries(D28J_PARTS).map(([b,ps])=>[b,ps.map(p=>({part:p,data:!!scanData015D4[p],ready:!!scans015D4[p]?.ready,error:scans015D4[p]?.error||null}))])),
 spots:Object.fromEntries(Object.keys(treePlanJ).map(z=>[z,treesPlanJ(z).map(o=>o.bundle+'@'+o.x+','+o.z)])),
 alphaMode:'BLEND',alphaCut:0,windD:.05,motion:4.8});

const natureZonesG=new Set(['forest','mainland','asia_east','asia_southeast']);
let natureBudgetG=0,natureDrawG={fern:0,rock:0,log:0};
function drawNatureG(family,id,x,y,z,scale,angle){
 if(!gl||previewMode||S.quality==='low'||!natureZonesG.has(S.zone)||!Number.isFinite(scale)||scale<=0)return false;
 const key='nature-g-'+family,d=natureDataG[family];if(!d)return false;const g=d.groups[id];
 const cap=S.quality==='high'?46000:28000,limit=family==='log'?1:family==='rock'?4:5;
 if(natureDrawG[family]>=limit||natureBudgetG+g.tri>cap)return false;
 if(!scans015D4[key]){scanData015D4[key]=d;initScans015D4([key]);}
 const s=scans015D4[key];if(!s?.ready)return false;
 const item=s.groups[id];
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.wildMotion6,0);
 try{gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,scale,scale,scale);gl.uniformMatrix3fv(loc.rotation,false,rotY(angle));gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,1);gl.uniform1f(loc.metallic,0);s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});gl.bindBuffer(gl.ARRAY_BUFFER,item.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,item.eb);for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}gl.drawElements(gl.TRIANGLES,item.count,gl.UNSIGNED_SHORT,0);stats015B.draws++;stats015B.triangles+=item.count/3;stats015B.textured++;natureDrawG[family]++;natureBudgetG+=g.tri;return true;
 }finally{gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}
}
function natureRockG(x,z,w,h,d){if(Math.hypot(x-S.x,z-S.z)>7||!natureDataG.rock)return false;const id=Math.floor(rnd013(x*31+z*19)*6),g=natureDataG.rock.groups[id],s=g.span;return drawNatureG('rock',id,x,0,z,Math.min(Math.min(w,d)/Math.max(.01,Math.hypot(s[0],s[2])),h/Math.max(.01,s[1])),x*.17+z*.21)}
function natureFernG(x,z,h,angle){if(!natureDataG.fern)return false;const id=Math.floor(rnd013(x*17+z*31)*4),s=natureDataG.fern.groups[id].span;return drawNatureG('fern',id,x,.025,z,Math.min(.95,h/Math.max(.1,s[1])),angle)}
// Small, nonblocking log decoration on checked empty ground; not an encounter or habitat claim.
function natureLogG(zone,x,z,dist,seed){if(dist>7||dist<2||seed%9!==0||S.quality!=='high')return false;
 for(let i=0;i<8;i++){let a=i*Math.PI/4,xx=x+Math.cos(a)*.8,zz=z+Math.sin(a)*.8;if(Land.path(zone,xx,zz)||Land.hit(zone,xx,zz)||fieldEntriesD18(zone).some(e=>Math.hypot(e.x-xx,e.z-zz)<1.2))return false;}
 return drawNatureG('log',0,x,.015,z,1.35,seed*.41);
}
window.natureStatusG=()=>({triangles:natureBudgetG,draws:{...natureDrawG},families:Object.fromEntries(Object.entries(natureDataG).map(([k,d])=>[k,{models:d.groups.map(g=>g.tri),ready:!!scans015D4['nature-g-'+k]?.ready,error:scans015D4['nature-g-'+k]?.error||null}]))});

window.wildAssetStatus015D6=()=>({draws:wildDraws015D6,drawn:[...wildDrawNames015D6],models:Object.fromEntries(Object.keys(wildData015D6).map(n=>{const s=scans015D4["wild-"+n];return [n,{tri:wildData015D6[n].tri,ready:!!s?.ready,loaded:s?.loaded||0,error:s?.error||null}]}))});
let perfRun9=null,perfResult9=null;window.startPerformance9=()=>{perfResult9=null;perfRun9={start:performance.now(),last:0,rows:[],zone:S.zone,quality:S.quality};return true};window.performanceReport9=()=>{if(perfRun9)return {running:true,samples:perfRun9.rows.length};return perfResult9||{running:false,samples:0}};function record9(t){if(!perfRun9)return;let r=perfRun9;if(document.hidden||r.zone!==S.zone||r.quality!==S.quality){perfRun9=null;perfResult9={running:false,aborted:true,reason:'scene / quality / visibility changed'};return}if(r.rows.length<1800){r.rows.push({gap:r.last?t-r.last:0,cpu:perf8.lastMs,draws:stats015B.draws,tri:stats015B.triangles,pixels:canvas.width*canvas.height});r.last=t}if(performance.now()-r.start>=30000||r.rows.length>=1800){let a=r.rows,sort=k=>a.map(x=>x[k]).filter(v=>v>0).sort((a,b)=>a-b),pct=(v,p)=>v.length?+v[Math.min(v.length-1,Math.floor((v.length-1)*p))].toFixed(2):0;perfResult9={running:false,samples:a.length,zone:r.zone,quality:r.quality,renderer:gl?'WebGL':'Canvas',durationMs:Math.round(performance.now()-r.start),frameGapP50Ms:pct(sort('gap'),.5),frameGapP95Ms:pct(sort('gap'),.95),cpuSubmitP95Ms:pct(sort('cpu'),.95),maxDraws:Math.max(0,...a.map(x=>x.draws)),maxTriangles:Math.max(0,...a.map(x=>x.tri)),pixels:a.at(-1)?.pixels||0};perfRun9=null}}document.addEventListener('visibilitychange',()=>{if(document.hidden&&perfRun9){perfRun9=null;perfResult9={running:false,aborted:true,reason:'visibility changed'}}});const terrainD21={};const terrainStatusD21={ready:[],errors:[],current:null};
if(gl){for(const [key,src] of Object.entries(TERRAIN_MAPS_D26)){const tex=gl.createTexture();terrainD21[key]=tex;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const im=new Image();im.onload=()=>{try{gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);if(gl.getError()!==gl.NO_ERROR)throw Error('upload');terrainStatusD21.ready.push(key)}catch(e){terrainStatusD21.errors.push(key+':'+e.message)}finally{gl.activeTexture(gl.TEXTURE0)}};im.onerror=()=>terrainStatusD21.errors.push(key+':decode');im.src='data:image/jpeg;base64,'+src;}gl.activeTexture(gl.TEXTURE0);}
const forestTex22={},forestStatus22={ready:[],errors:[],active:false};let FOREST_TEX22=[],forestTex22LoadedD26=false;
function initForestTex22(){if(!gl||forestTex22LoadedD26||!FOREST_TEX22.length)return;forestTex22LoadedD26=true;for(const d of FOREST_TEX22){const tx=gl.createTexture();forestTex22[d.key]=tx;gl.activeTexture(gl.TEXTURE0+d.unit);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([128,128,128]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);const im=new Image();im.onload=()=>{try{gl.activeTexture(gl.TEXTURE0+d.unit);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,d.key==='leafNR'?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,d.key==='leafNR'?gl.REPEAT:gl.CLAMP_TO_EDGE);if((im.width&(im.width-1))===0&&(im.height&(im.height-1))===0){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}if(gl.getError()!==gl.NO_ERROR)throw Error('upload');forestStatus22.ready.push(d.key)}catch(e){forestStatus22.errors.push(d.key+':'+e.message)}finally{gl.activeTexture(gl.TEXTURE0)}};im.onerror=()=>forestStatus22.errors.push(d.key+':decode');im.src='data:image/'+d.mime+';base64,'+d.src;}gl.activeTexture(gl.TEXTURE0);}
window.fieldLightingD22D=()=>({method:"HDR-derived diffuse ambient, six axes",active:!!gl&&["forest","mainland","asia_east","asia_southeast"].includes(S.zone)&&S.quality!=="low",source:"forest_slope_2k.exr",irradiance:[[0.3419141170914767,0.4041671767873037,0.5608266080096921],[0.15787983045175807,0.13692258913066316,0.10112692033789518],[0.5729265031855464,0.724274132500251,1.110733599149217],[0.13228548348707356,0.09160349419604905,0.05371416725762146],[0.25500156003641394,0.2576400414851072,0.30621562515991113],[0.18455954062416247,0.19889585884323588,0.22691760091331725]]});
window.fieldMaterialsD22=()=>({...forestStatus22,ready:[...forestStatus22.ready],errors:[...forestStatus22.errors]});
function terrainBindD21(zone,q){const fallback=isSea(zone)||['beach','asia_coast'].includes(zone)?'sand':zone==='town'||zone==='museum'?'dirt':'forest',preferred=isSea(zone)?'d29a_coral':zone==='town'?'d29a_town':zone==='forest'||zone==='asia_southeast'?'d29a_tropical':zone==='mainland'||zone==='asia_east'?'d29a_temperate':fallback,key=terrainStatusD21.ready.includes(preferred)?preferred:fallback;terrainStatusD21.current=key;forestStatus22.active=fallback==='forest'&&q!=='low'&&forestStatus22.ready.length===3&&terrainStatusD21.ready.includes('forest');gl.uniform1f(loc.forestReady22,forestStatus22.active?1:0);for(const [k,u] of [['mossColor',5],['leafNR',6],['mossNR',7]]){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,forestTex22[k]);}gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,terrainD21[key]);gl.uniform1f(loc.terrainReady21,q!=='low'&&terrainStatusD21.ready.includes(key)?1:0);gl.activeTexture(gl.TEXTURE0)}
// Read-only on-device quality telemetry; no network or identifier collection.
let scaleD21=1.5,slowD21=0,fastD21=0,lastZoneD21='',samplesD21=[];function autoD21(q,zone,gap,submit){if(q!=='auto'||zone!==lastZoneD21){slowD21=fastD21=0;lastZoneD21=zone;scaleD21=1.5;return}if(gap>0&&gap<250){if(gap>42||submit>22){slowD21++;fastD21=0}else if(gap<29&&submit<13){fastD21++;slowD21=0}else{slowD21=fastD21=0}if(slowD21>=24){scaleD21=Math.max(1,scaleD21-.25);slowD21=0}if(fastD21>=120){scaleD21=Math.min(1.5,scaleD21+.25);fastD21=0}}}
window.fieldQualityD21=()=>({materials:{...terrainStatusD21,ready:[...terrainStatusD21.ready],errors:[...terrainStatusD21.errors]},autoScale:scaleD21,quality:S.quality,zone:S.zone,samples:samplesD21.length,p95FrameMs:samplesD21.length?[...samplesD21].sort((a,b)=>a-b)[Math.floor((samplesD21.length-1)*.95)]:null,renderer:gl?'WebGL':'Canvas'});

// D23-A: zone-specific atmosphere and batched coast detail; rendering only.
const scenicProfilesD23={
 forest:['#729dad','#dce4c9','#adc5b1',6,28],
 mainland:['#83acc5','#e5e9d5','#c7d5c3',8,33],
 beach:['#469fcf','#e5f4ec','#c1e2e3',11,42],
 town:['#83b3cf','#edf0de','#ced9c9',10,36],
 museum:['#aabdc3','#e5e0ce','#e1ded0',20,55],
 asia_east:['#769bb9','#dfe7d2','#bccbb6',8,34],
 asia_southeast:['#6697a5','#d2e2c3','#8eae9d',5,27],
 asia_coast:['#469fcf','#e5f4ec','#c1e2e3',11,42]};
function scenicProfileD23(zone,depth){if(isSea(zone)){const a=['#75bdd9','#cae9df','#a5d5df',8,34],b=['#8ad3d6','#377f9c','#74b4c3',6,28],c=['#3f7a94','#1d5165','#357386',5,22],p=depth<=.8?a:b,q=depth<=.8?b:c,u=Math.max(0,Math.min(1,depth<=.8?depth/.8:(depth-.8)/1.4));return p.map((x,i)=>i>2?x+(q[i]-x)*u:'#'+[1,3,5].map(k=>Math.round(parseInt(x.slice(k,k+2),16)+(parseInt(q[i].slice(k,k+2),16)-parseInt(x.slice(k,k+2),16))*u).toString(16).padStart(2,'0')).join(''));}return scenicProfilesD23[zone]||null;}
let coastMeshD23=null,coastDrawD23=0,museumDrawD23=0;
function coastalDetailD23(zone,t){coastDrawD23=0;if(!gl||S.quality==='low'||!['beach','asia_coast'].includes(zone)||S.z>16||S.x>19)return;
 if(!coastMeshD23){let v=[];for(let i=0;i<48;i++){let x=i*.25,x1=x+.25,z=2.07+.065*Math.sin(x*1.8)+.04*Math.sin(x*4.7),z1=2.07+.065*Math.sin(x1*1.8)+.04*Math.sin(x1*4.7),w=.025+.035*rnd013(i+23);for(const p of [[x,.05,z],[x,.05,z+w],[x1,.05,z1+w],[x,.05,z],[x1,.05,z1+w],[x1,.05,z1]])v.push(...p,0,1,0)}coastMeshD23=buffer(v);coastMeshD23.layer=2;}
 for(let i=0;i<2;i++){mesh(coastMeshD23,0,0,-i*.22+.05*Math.sin(t*.0008+i),1,1,1,i?'#b4ddd2':'#e0f1e4');coastDrawD23++;}}
function museumDetailD23(zone){museumDrawD23=0;if(!gl||S.quality==='low'||zone!=='museum')return;for(let i=0;i<4;i++){let x=1.5+i*3;box(x,1.85,.15,2.1,.8,.045,'#3f6664');box(x,1.39,.19,2.14,.045,.05,'#b5a37a');museumDrawD23+=2;}for(let z of [3,6,9]){box(.16,1.75,z,.045,.85,1.6,'#416865');museumDrawD23++;}}
window.scenicStatusD23=()=>({zone:S.zone,profile:scenicProfileD23(S.zone,isSea(S.zone)?Ocean.status().depth:0),coastDraws:coastDrawD23,museumDraws:museumDrawD23});

// D23-C: bounded procedural scenery. No new colliders or educational content.
let shoreD23C=null,streetD23C=null,sceneD23C={shore:0,town:0,sea:0};
function ribbonD23C(v,x0,x1,z0,z1,w0,w1,y){for(const p of [[x0,y,z0],[x0,y,z0+w0],[x1,y,z1+w1],[x0,y,z0],[x1,y,z1+w1],[x1,y,z1]])v.push(...p,0,1,0)}
function coastD23C(t){if(!shoreD23C){let a=[[],[],[]];for(let i=0;i<96;i++){let x=i/8,x1=x+.125,f=k=>2.12+.065*Math.sin(k*1.8)+.04*Math.sin(k*4.7);ribbonD23C(a[0],x,x1,f(x),f(x1),.25,.25,.035);ribbonD23C(a[1],x,x1,f(x)+.25,f(x1)+.25,.20,.20,.033);ribbonD23C(a[2],x,x1,f(x)-.16,f(x1)-.16,.012+.025*rnd013(i+40),.012+.025*rnd013(i+41),.065)}shoreD23C=a.map(v=>buffer(v));}mesh(shoreD23C[0],0,0,0,1,1,1,'#b5ab8b');mesh(shoreD23C[1],0,0,0,1,1,1,'#d5c6a2');mesh(shoreD23C[2],0,0,.07*Math.sin(t*.0011),1,1,1,'#e5f5e8');sceneD23C.shore=3;}
function townD23C(){if(!streetD23C){let a=[[],[]];for(let i=0;i<12;i++){if(i>=5&&i<=6)continue;for(let x of [5.02,6.88])ribbonD23C(a[0],x,x+.09,i,i,.98,.98,.038);for(let z of [5.02,6.88])ribbonD23C(a[0],i,i+.98,z,z,.09,.09,.038);for(let x of [5.12,6.78])ribbonD23C(a[1],x,x+.035,i,i,.98,.98,.041);for(let z of [5.12,6.78])ribbonD23C(a[1],i,i+.98,z,z,.035,.035,.041)}streetD23C=a.map(v=>buffer(v));}if(S.x<18&&S.z<18){mesh(streetD23C[0],0,0,0,1,1,1,'#b8b6a9');mesh(streetD23C[1],0,0,0,1,1,1,'#e1ddce');sceneD23C.town+=2;}const lots=Land.visible('town',S.x,S.z,9).filter(o=>['house','lab','clinic'].includes(o.kind)&&o.w>.6&&o.h>.75).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z)).slice(0,4);for(const o of lots){const {x,z,w,h,d}=o;for(const side of [-1,1]){let xx=x+side*(w/2+.012);box(xx,h*.58,z,.025,Math.min(h*.34,.65),Math.min(d*.5,.65),'#536f78');box(xx,h*.58,z,.032,.035,Math.min(d*.5,.65),'#c5c5b3');box(xx,h*.58,z,.032,Math.min(h*.34,.65),.035,'#c5c5b3');sceneD23C.town+=3;}}}
// D29-B: bounded facade details on nearby existing buildings.
function facadeD29B(zone){if(!gl||S.quality==='low'||zone!=='town')return;const lots=Land.visible(zone,S.x,S.z,12).filter(o=>['house','lab','clinic'].includes(o.kind)&&o.w>=1.2&&o.h>=1.2&&o.d>=1.1).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z)).slice(0,S.quality==='high'?4:2);for(const o of lots){const {x,z,w,h,d}=o;const front=z+d*.5+.018;for(const dx of [-.25,.25]){const wx=x+w*dx;box(wx,h*.61,front,Math.min(.48,w*.22),Math.min(.46,h*.24),.035,'#526f79');box(wx,h*.61,front+.022,.025,Math.min(.46,h*.24),.018,'#b4b9b0')}box(x,h*.12,front,w*.92,.055,.05,'#92958a')}}
function extraD23C(zone,t){sceneD23C={shore:0,town:0,sea:0};d29eScene(zone,t);if(!gl||S.quality==='low')return;if(['beach','asia_coast'].includes(zone)&&S.x<19&&S.z<16){openCoastD23C(t);coastD23C(t);}else if(zone==='town'){townD23C();facadeD29B(zone)}else if(isSea(zone))sceneD23C.sea=1;}
window.sceneStatusD23C=()=>({...sceneD23C});
// D23-C2: open sea beyond the playable shoreline; no collision changes.
let openSeaD23C=null;
function openCoastD23C(t){if(!openSeaD23C){const groups=Array.from({length:7},()=>[]);for(const [i,z0,z1] of [[0,-45,-22],[1,-22,-12],[2,-12,-7],[3,-7,-4],[4,-4,-2],[5,-2,.08]])ribbonD23C(groups[i],-38,48,z0,z0,z1-z0,z1-z0,.028+i*.001);for(let i=0;i<64;i++){let x=-16+rnd013(i*7+3)*44,z=-11+rnd013(i*7+6)*10,len=.35+rnd013(i*7+7)*1.8;ribbonD23C(groups[6],x,x+len,z,z+.04,.012,.014,.045)}openSeaD23C=groups.map(buffer)}for(let i=0;i<6;i++)mesh(openSeaD23C[i],0,0,0,1,1,1,['#237a9c','#2b87a5','#379ab2','#45aabf','#54b8c7','#63c1cb'][i]);mesh(openSeaD23C[6],0,0,.10*Math.sin(t*.0007),1,1,1,'#8acfd1');}

// D23-D: render-only performance guard; no changes to gameplay or saves.
const qualityBudgetD23D={maxAutoPixels:1100000,autoHz:30,slowGap:50,slowSubmit:22};
let budgetStateD23D={mode:null,zone:null,scale:1.5,slow:0,fast:0};
function pixelRatioD23D(q,w,h,dpr,scale){const base=Math.min(q==='low'?1:q==='high'?2:scale,dpr||1);return q==='auto'&&w>0&&h>0?Math.min(base,Math.sqrt(qualityBudgetD23D.maxAutoPixels/(w*h))):base;}
function adaptD23D(q,zone,gap,submit){let b=budgetStateD23D;if(q!==b.mode||zone!==b.zone){budgetStateD23D={mode:q,zone,scale:1.5,slow:0,fast:0};return 1.5;}if(q!=='auto'||gap<=0||gap>=250)return b.scale;if(gap>qualityBudgetD23D.slowGap||submit>qualityBudgetD23D.slowSubmit){b.slow++;b.fast=0;}else if(gap<=40&&submit<13){b.fast++;b.slow=0;}else{b.slow=b.fast=0;}if(b.slow>=12){b.scale=Math.max(.75,b.scale-.25);b.slow=0;}if(b.fast>=120){b.scale=Math.min(1.5,b.scale+.25);b.fast=0;}return b.scale;}
window.deviceQualityD23D=()=>({mode:S.quality,zone:S.zone,targetHz:S.quality==='auto'?30:S.quality==='low'?30:null,autoScale:budgetStateD23D.scale,maxAutoPixels:qualityBudgetD23D.maxAutoPixels,pixels:canvas.width*canvas.height,submitMs:perf8.lastMs,frameGapMs:perf8.frameGap,frames:perf8.frames,renderer:gl?'WebGL':'Canvas'});

let prevRender=-1000;function render(t){$('dive').hidden=$('surface').hidden=!isSea(S.zone);if(!enabled||document.hidden)return;const q=S.quality||'auto';if(budgetStateD23D.mode!==q||budgetStateD23D.zone!==S.zone){scaleD21=adaptD23D(q,S.zone,0,0);samplesD21.length=0;}const interval=soft?(q==='low'?100:q==='high'?50:70):(q==='high'?0:1000/30);if(t-prevRender<interval-(interval?0.8:0))return;const start8=performance.now();perf8.frameGap=t-prevRender;prevRender=t;perf8.culled=perf8.culledTriangles=0;let r=W.getBoundingClientRect(),d=pixelRatioD23D(q,r.width,r.height,devicePixelRatio,scaleD21),w=Math.floor(r.width*d),h=Math.floor(r.height*d);if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}if(gl)gl.viewport(0,0,w,h);let zone=S.zone,Z=zones[zone],sea=isSea(zone),y=sea?Ocean.height():groundY27C(zone,S.x,S.z);let waterColor=sea?(Ocean.status().depth>1.6?'#245d76':Ocean.status().depth>.25?'#4c92ab':'#9dd5df'):Z.sky;let sky=rgb(waterColor),top=sea?tint(waterColor,.09):'#6ba4c6',bottom=sea?tint(waterColor,-.12):tint(Z.sky,.1);if(zone==='museum'){top='#7d949b';bottom=Z.sky}else if(!sea&&q!=='low'){if(['forest','asia_southeast'].includes(zone)){top='#6395b0';bottom='#d3e0c4'}else if(['mainland','asia_east'].includes(zone)){top='#72a5ca';bottom='#e1e7ce'}else if(['beach','asia_coast'].includes(zone)){top='#439ed1';bottom='#e1f2eb'}}fogRGB=sky;fogNear=sea?(Ocean.status().depth>.25?5:4):7;fogFar=sea?(Ocean.status().depth>.25?21:18):26;
if(q!=='low'){const p=scenicProfileD23(zone,sea?Ocean.status().depth:0);if(p){[top,bottom]=p;fogRGB=rgb(p[2]);fogNear=p[3];fogFar=p[4];}}let bg=`linear-gradient(180deg,${top},${bottom})`;if(canvas.style.background!==bg)canvas.style.background=bg;
if(gl){stats015B={draws:0,triangles:0,textured:0};gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform3fv(loc.fogColor,fogRGB);gl.uniform2f(loc.fogRange,fogNear,fogFar);gl.uniform1f(loc.timeD,(t/1000)%4096);terrainBindD21(zone,q);gl.uniform1f(loc.waterD,sea&&q!=='low'?1:0);gl.uniform1f(loc.landLight4,['forest','mainland','asia_east','asia_southeast'].includes(zone)&&q!=='low'?1:0)}else{sw=w;sh=h;triangles=[];let g=soft.createLinearGradient(0,0,0,h);g.addColorStop(0,top);g.addColorStop(1,bottom);soft.fillStyle=g;soft.fillRect(0,0,w,h)}let eye=solveCamera10(zone,S.x,S.z,y,yaw,sea);terrainEye013=eye;vp=camera(eye,[S.x,y+.83*humanScaleD26(zone),S.z],w/h);if(gl){frustum8(vp);gl.uniformMatrix4fv(loc.vp,false,new Float32Array(vp));gl.uniform3fv(loc.eye,eye)}assetDraws015C2={};importedDraws015D3={};scanDraws015D4=0;scanTriangles015D4=0;wildDraws015D6=0;wildDrawNames015D6=[];wildTries015D6=0;coralDrawNames015D6=[];forestCount7=0;fernCountE=0;treeCountsE=[0,0,0];islandDrawI=0;islandVariantIB=null;natureBudgetG=0;natureDrawG={fern:0,rock:0,log:0};realismDraws11={habu:0,human:0,rock:0};if(typeof sceneReset28F==='function')sceneReset28F();for(const k of Object.keys(assetDraws8))delete assetDraws8[k];for(const k of Object.keys(draws9))delete draws9[k];sceneReset27C();terrainD27C(zone);if(S.x<27&&S.z<27)scenery013(zone,sea,t);if(S.x<29&&S.z<29)landmarks014(zone,t);if(sea&&S.x<14&&S.z<14)caustics013(zone,t);
if(isLand(zone)){landscape(zone,t)}else if(zone==='museum'){box(6,1.5,0,12,3,.25,'#b1b7aa');box(0,1.5,6,.25,3,12,'#b1b7aa');box(12,1.5,6,.25,3,12,'#b1b7aa');for(let [i,e] of museumEntries().entries()){let x=2+(i%4)*2.6,z=2+Math.floor(i/4)*2.15;box(x,.38,z,1.25,.75,1.15,'#5e7773');creature({...e,x,z},t)}}else if(sea){for(let [i,o] of Ocean.obstacles.entries()){const {x,z,height}=o;if(x>=fieldSizeD26(zone)||z>=fieldSizeD26(zone)||Math.hypot(x-S.x,z-S.z)>17)continue;mesh(A006['cliff-corner-rock'],x,0,z,3.1,height,3.1,'#829e9b',rotY(i*.8));ball(x,.20,z,.76,.40,.72,'#6d9692');if(Math.hypot(x-S.x,z-S.z)<8&&drawScan015D4(scanNames015D4[i%scanNames015D4.length],x,Math.max(.2,height*.6),z,Math.min(1.1,height*.8),i*.8))continue;for(let j=0;j<3;j++){let c=(zone==='reef'?['#c48eb8','#e9a774','#82b8ad']:['#d48a89','#dcab65','#8db6b0'])[i%3];limb([x,.28,z],[x+(j-1)*.27,height,z+.12*j],.12,c);ball(x+(j-1)*.27,height,z+.12*j,.20,.18,.20,c);if(S.quality!=='low'){limb([x+(j-1)*.2,height*.7,z],[x+(j-1)*.35,height+.18,z+.19],.055,c);limb([x+(j-1)*.2,height*.6,z],[x+(j-1)*.32,height-.02,z-.22],.055,c)}}}for(const f of Ocean.fish())if(Math.hypot(f.x-S.x,f.z-S.z)<17)reefFish(f,t);if(Ocean.status().depth<.25&&S.x<18&&S.z<18){for(let i=0;i<4;i++)mesh(A006['ground-riveropen'],2+i*2.6,3.03,11.65,2.6,1,.5,'#75c8d6')}}
scenery9(zone,t);coastalDetailD23(zone,t);museumDetailD23(zone);extraD23C(zone,t);fieldDetailD20(zone,t);grassDraws10=0;groundCover10(zone);decor015C2(zone);logsD27C(zone,t);understory27C(zone,t);waterD27C(zone,t);propsDetail27C(zone,t);modelsD28F(zone,t);
 if(!previewMode&&gl&&S.quality!=='low'){drawBarracudaJ(zone,t);drawTreesJ(zone,t)}const planD28C=wildlifeDrawPlanD28C(fieldEntriesD18(zone),S.x,S.z,q);window.wildlifeRenderStatusD28C={full:planD28C.full.length,markers:planD28C.markers.length,cap:planD28C.cap};for(const e of planD28C.markers){const y=e.habitatD27?.mode==='exhibit'?.44:isSea(zone)?Ocean.creatureY(e):groundY27C(zone,e.x,e.z);{const m=sightingMarkerD28D(e,t);box(e.x,1.55+y,e.z,m.size,m.size,m.size,m.color)};}for(let e of planD28C.full){if(e.habitatD27?.mode==='exhibit'){box(e.x,.18,e.z,1.1,.36,1.1,'#557c80');box(e.x,.37,e.z,1.16,.07,1.16,'#9dc9c2');box(e.x+.48,.65,e.z,.12,.6,.12,'#d2e2cb');}creature(e,t);}let [sx,sz]=Z.supply;if(zone!=='museum'&&!asiaZonesD18.has(zone)&&!S.usedBoxes.includes(zone)){box(sx,.25,sz,.65,.5,.65,'#d7ab60');box(sx,.52,sz,.68,.08,.68,'#f5d994')}
for(const p of districtList26(zone))if(p.kind==='supply'&&Math.hypot(p.x-S.x,p.z-S.z)<26){box(p.x,.25,p.z,.65,.5,.65,'#d7ab60');box(p.x,.52,p.z,.68,.08,.68,'#f5d994')}if(isLand(zone)){shadowAt013(5.85,6.55,.6*humanScaleD26(zone),.42*humanScaleD26(zone),zone);doctorModel(t,5.85,6.55,0,.4,humanScaleD26(zone));shadowAt013(S.x,S.z,.65*humanScaleD26(zone),.45*humanScaleD26(zone),zone,groundY27C(zone,S.x,S.z)+.019)}avatar(t);if(soft)paint(soft);perf8.zone=zone;perf8.frames++;perf8.lastMs=performance.now()-start8;if(perf8.frameGap>0&&perf8.frameGap<250){samplesD21.push(perf8.frameGap);if(samplesD21.length>180)samplesD21.shift()}scaleD21=adaptD23D(q,zone,perf8.frameGap,perf8.lastMs);record9(t)}
for(const id of ['view','turnL','turnR'])$(id).addEventListener('click',()=>setQuickMenu(false));window.render3D=t=>{if(document.hidden)return;if(!busy||$('overlay').hidden)render(t);else if(perfRun9){perfRun9=null;perfResult9={running:false,aborted:true,reason:'overlay opened'}}preview(t)};window.graphicsStatus=()=>({mode:S.quality,renderer:gl?'WebGL':'Canvas',width:canvas.width,height:canvas.height,material:gl?'GGX direct-light':'flat Canvas',realism015D:gl&&S.quality!=='low',snakePoses:snakePoseCount015D,geometry015D2:Object.fromEntries(Object.entries(detail015D2).map(([k,v])=>[k,v.count/3])),rockReady,gpuError,draws:stats015B.draws,triangles:stats015B.triangles,textured:stats015B.textured});canvas.style.display='block';canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();enabled=false;canvas.style.display='none';say('3D描画が中断したため2D表示に切り替えました。')});
/* D26 data bridge: the heavy 3D payload lives in data/*.js and is loaded after first paint.
   Each bridge adopts its payload, then re-runs only the derived setup that needs it. */
const D26_LOADED={},D26_FAILED={};
window.d26Data={
 meshes:v=>{mossRocksF=v},
 meshesRaw:v=>{mossRocksF=v.map(parts=>parts.map(p=>{let m=buffer(p.v);m.rock015D3=!p.moss;m.style015D=p.moss?2:11;m.roughness015D3=.94;return {m,moss:p.moss}}))},
 atlas:v=>{Object.assign(atlasImages9,v)},
 scans:v=>{Object.assign(scanData015D4,v);d26InitScans()},
 imported:v=>{Object.assign(importedData015D3,v);d26InitImported()},
 assets9:v=>{Object.assign(assets9Data,v)},
 assets8:v=>{Object.assign(assets8Data,v)},
 wild:v=>{Object.assign(wildData015D6,v);d26InitWild()},
 props27c:v=>{Object.assign(scanData015D4,v);bound=null},
 models28f:v=>{Object.assign(scanData015D4,Object.fromEntries(Object.entries(v).map(([k,d])=>['d28f-'+k,d])));bound=null},
 models28j:v=>{Object.assign(scanData015D4,Object.fromEntries(Object.entries(v).map(([k,d])=>['d28j-'+k,d])));bound=null},
 barracuda28j:v=>{BARRA28J=v;barraState='ready';bound=null},
 nature:v=>{Object.assign(natureDataG,v)},
 islands:(a,b)=>{Object.assign(islandTreeI,a);Object.assign(islandTreeIB,b)},
 forestTex:v=>{FOREST_TEX22=v;initForestTex22()},
 status:()=>({loaded:{...D26_LOADED},failed:{...D26_FAILED},
   counts:{scans:Object.keys(scanData015D4).length,wild:Object.keys(wildData015D6).length,
   nature:Object.keys(natureDataG).length,islands:Object.keys(islandTreeI).length+Object.keys(islandTreeIB).length,
   assets9:Object.keys(assets9Data).length,assets8:Object.keys(assets8Data).length,
   atlas:Object.keys(atlasImages9).length,meshes:mossRocksF.length,uploaded:Object.keys(scans015D4).length}})
};
window.d26Status=()=>window.d26Data.status();
window.d26Quality=()=>({pixelRatioD23D,adaptD23D,reset:()=>{budgetStateD23D={mode:null,zone:null,scale:1.5,slow:0,fast:0}}});
const D26_QUEUE=['data/meshes.js','data/atlas.js','data/imported.js','data/assets9.js','data/assets8.js','data/scans.js','data/wild.js','data/textures.js','data/nature.js'];
const D26_NEED={forest:['data/textures.js','data/nature.js','data/wild.js'],mainland:['data/textures.js','data/nature.js','data/wild.js'],asia_east:['data/textures.js','data/nature.js','data/wild.js'],asia_southeast:['data/textures.js','data/nature.js','data/wild.js'],sea:['data/scans.js','data/wild.js'],reef:['data/scans.js','data/wild.js'],beach:['data/scans.js','data/wild.js'],asia_coast:['data/scans.js','data/wild.js']};
const d26Pending=[...D26_QUEUE];let d26Busy=false,d26PriorityZone=null;
function d26Prioritize(zone){if(zone===d26PriorityZone)return;d26PriorityZone=zone;const need=D26_NEED[zone]||[];d26Pending.sort((a,b)=>(need.indexOf(b)+1||99)-(need.indexOf(a)+1||99));}
function d26Next(){if(d26Busy)return;const file=d26Pending.shift();if(!file)return;d26Busy=true;
 const s=document.createElement('script');s.src=file;s.async=false;
 s.onload=()=>{D26_LOADED[file]=Date.now();d26Busy=false;d26Next()};
 s.onerror=()=>{D26_FAILED[file]=Date.now();d26Busy=false;d26Next()};
 document.body.appendChild(s);}
d26Prioritize(S.zone);
window.addEventListener('load',()=>{setTimeout(d26Next,140);setInterval(()=>{d26Prioritize(S.zone);if(!d26Busy&&d26Pending.length&&!document.hidden)d26Next()},900)});

/* No.015-D28-F: the selected CC0 models for the Japan edition, with two LOD levels,
   texture/state reuse per model and a fixed per-frame budget.
   The payload (data/models28f.js) is lazy: it loads after first paint and is registered
   through the same scan path the D27-C props use (17-byte vertices + 3 maps). */
let D28F_LOADED = 0, D28F_TRIES = 0, D28F_TICK = 0, D28F_INITS = 0;
const d28fUsed = {}, d28fDraws = {}, d28fTris = {}, d28fEvicted = {evictions: 0};
const K28F = k => 'd28f-' + k;

/* ---------- model catalogue: zone, size class, view range, per-frame cap ---------- */
const D28F_SPEC = {
  azalea:      {parts: ['azalea'],      zones: ['forest', 'town', 'mainland', 'asia_east'], h: [.80, 1.25], floor: 'land',  near: 9,  far: 22, max: 3, weight: 3},
  hydrangea:   {parts: ['hydrangea'],   zones: ['forest', 'town', 'asia_east'],              h: [.85, 1.20], floor: 'land',  near: 9,  far: 20, max: 2, weight: 2, wet: 7},
  sago:        {parts: ['sago'],        zones: ['town', 'beach', 'asia_southeast', 'asia_coast'],                h: [1.10, 1.70], floor: 'land', near: 11, far: 26, max: 2, weight: 2},
  fernBush:    {parts: ['fernBush'],    zones: ['forest', 'mainland', 'asia_east', 'asia_southeast'],          h: [.45, .85],  floor: 'land',  near: 8,  far: 17, max: 4, weight: 4},
  nettle:      {parts: ['nettle'],      zones: ['forest', 'mainland', 'asia_east'],          h: [.45, .80],  floor: 'land',  near: 7,  far: 15, max: 3, weight: 3},
  pineRoots:   {parts: ['pineRoots-a', 'pineRoots-b'], zones: ['beach', 'forest', 'asia_coast'], h: [.70, 1.20], floor: 'land',
                near: 9, far: 19, max: 2, weight: 2},
  fungusLog:   {parts: ['fungusLog'],   zones: ['forest', 'asia_east', 'asia_southeast'],                      h: [.50, .80], floor: 'land', near: 8, far: 18, max: 2, weight: 2},
  shiitake:    {parts: ['shiitake'],    zones: ['forest', 'asia_east'],                      h: [.18, .30], floor: 'land', near: 5, far: 11, max: 3, weight: 3, deadwood: 3.2},
  bolete:      {parts: ['bolete'],      zones: ['forest', 'mainland', 'asia_east'],          h: [.16, .28], floor: 'land', near: 5, far: 11, max: 2, weight: 2},
  toadstool:   {parts: ['toadstool'],   zones: ['forest', 'asia_east'],                      h: [.18, .32], floor: 'land', near: 5, far: 11, max: 2, weight: 2},
  dieffenbachia: {parts: ['dieffenbachia'], zones: ['town'],                    h: [.55, .85], floor: 'land', near: 7, far: 16, max: 2, weight: 2},
  anthurium:   {parts: ['anthurium'],   zones: ['town'],                        h: [.50, .80], floor: 'land', near: 7, far: 16, max: 2, weight: 2},
  daffodil:    {parts: ['daffodil'],    zones: ['forest', 'town'],              h: [.30, .45], floor: 'land', near: 6, far: 12, max: 2, weight: 2},
  scorpion:    {parts: ['scorpion'],    zones: ['forest'],                      h: [.12, .18], floor: 'land', near: 4, far: 8,  max: 1, weight: 1, motion: 6},
  orbWeaver:   {parts: ['orbWeaver'],   zones: ['forest', 'mainland'],          h: [.10, .15], floor: 'land', near: 4, far: 8,  max: 1, weight: 1},
  coconutCrab: {parts: ['coconutCrab'], zones: ['beach'],                       h: [.35, .55], floor: 'land', near: 6, far: 13, max: 1, weight: 1, motion: 6},
  urchin:      {parts: ['urchin'],      zones: ['sea', 'beach'],                h: [.22, .38], floor: 'water', near: 6, far: 13, max: 3, weight: 3, pool: 1},
  jellyfish:   {parts: ['jellyfish'],   zones: ['sea', 'reef'],                 h: [.45, .75], floor: 'float', near: 9, far: 20, max: 2, weight: 2, alpha: .82, motion: 2},
  barracuda:   {parts: ['barracuda'],   zones: ['sea', 'reef'],                 h: [1.40, 1.75], floor: 'swim', near: 12, far: 26, max: 1, weight: 2, swim: .55},
  staghorn:    {parts: ['staghorn'],    zones: ['sea', 'reef'],                 h: [.55, .95], floor: 'reef', near: 10, far: 22, max: 3, weight: 3},
  elkhorn:     {parts: ['elkhorn'],     zones: ['sea', 'reef'],                 h: [.55, 1.00], floor: 'reef', near: 10, far: 22, max: 3, weight: 3},
  tableCoral:  {parts: ['tableCoral'],  zones: ['sea', 'reef'],                 h: [.50, .90], floor: 'reef', near: 10, far: 22, max: 2, weight: 2},
  anemone:     {parts: ['anemone'],     zones: ['sea', 'reef'],                 h: [.30, .55], floor: 'reef', near: 7,  far: 15, max: 2, weight: 2, motion: 1},
  /* D29-C: 21 additional CC0 models. Sea entries use the reef/sand/swim floors; land
     entries join the existing weighted land plan. Sizes stay inside the D29-B view ranges. */
  stonefish:     {parts: ['stonefish'],     zones: ['sea', 'reef'],        h: [.32, .50], floor: 'reef', near: 8,  far: 16, max: 2, weight: 3},
  lionfish:      {parts: ['lionfish'],      zones: ['sea', 'reef'],        h: [.45, .68], floor: 'swim', near: 9,  far: 18, max: 2, weight: 3, swim: .35},
  blueRingOcto:  {parts: ['blueRingOcto'],  zones: ['sea', 'reef'],        h: [.16, .26], floor: 'reef', near: 6,  far: 12, max: 2, weight: 2, motion: 1},
  coneShell:     {parts: ['coneShell'],     zones: ['sea', 'beach'],       h: [.10, .18], floor: 'sand', near: 5,  far: 10, max: 3, weight: 3},
  stingray:      {parts: ['stingray'],      zones: ['sea'],                h: [.55, .85], floor: 'sand', near: 10, far: 20, max: 1, weight: 2, swim: .7},
  seaKrait:      {parts: ['seaKrait'],      zones: ['sea', 'reef'],        h: [.85, 1.15], floor: 'swim', near: 10, far: 20, max: 1, weight: 2, swim: .8},
  moonJelly:     {parts: ['moonJelly'],     zones: ['sea', 'reef'],        h: [.35, .60], floor: 'float', near: 9, far: 19, max: 2, weight: 2, alpha: .8, motion: 2},
  porcupinefish: {parts: ['porcupinefish'], zones: ['sea', 'reef'],        h: [.35, .55], floor: 'swim', near: 8,  far: 16, max: 2, weight: 2, swim: .5},
  morayEel:      {parts: ['morayEel'],      zones: ['sea', 'reef'],        h: [.45, .75], floor: 'reef', near: 8,  far: 16, max: 2, weight: 2, motion: 4},
  seaFan:        {parts: ['seaFan'],        zones: ['sea', 'reef'],        h: [.35, .60], floor: 'reef', near: 10, far: 22, max: 2, weight: 2, motion: 1},
  treeFern:      {parts: ['treeFern'],      zones: ['forest', 'asia_southeast'], h: [1.10, 1.70], floor: 'land', near: 10, far: 24, max: 2, weight: 2},
  elephantEar:   {parts: ['elephantEar'],   zones: ['town'],                 h: [.55, .90], floor: 'land', near: 7, far: 16, max: 2, weight: 2},
  lilyValley:    {parts: ['lilyValley'],    zones: ['forest', 'mainland', 'town'], h: [.22, .38], floor: 'land', near: 6, far: 13, max: 2, weight: 2},
  foxglove:      {parts: ['foxglove'],      zones: ['mainland', 'town'],   h: [.50, .80], floor: 'land', near: 7, far: 15, max: 2, weight: 2},
  flyAgaric:     {parts: ['flyAgaric'],     zones: ['forest', 'mainland'], h: [.18, .32], floor: 'land', near: 5, far: 11, max: 2, weight: 2},
  oysterMushroom:{parts: ['oysterMushroom'],zones: ['forest'],              h: [.12, .22], floor: 'land', near: 5, far: 10, max: 2, weight: 2, deadwood: 3.4},
  mossyBoulder:  {parts: ['mossyBoulder'],  zones: ['forest', 'town', 'beach'], h: [.35, .60], floor: 'land', near: 8, far: 18, max: 2, weight: 2},
  blackWidow:    {parts: ['blackWidow'],    zones: ['forest', 'town'],     h: [.07, .12], floor: 'land', near: 4, far: 8,  max: 1, weight: 1},
  giantHornet:   {parts: ['giantHornet'],   zones: ['forest', 'mainland', 'asia_east'], h: [.10, .16], floor: 'land', near: 5, far: 10, max: 1, weight: 1, motion: 6},
  monarch:       {parts: ['monarch'],       zones: ['forest', 'town'],     h: [.10, .16], floor: 'land', near: 5, far: 10, max: 1, weight: 1, motion: 6},
  kingCobra:     {parts: ['kingCobra'],     zones: ['asia_southeast', 'asia_east'], h: [.70, 1.00], floor: 'land', near: 8, far: 16, max: 1, weight: 2, motion: 7}
};
const D28F_LAND = ['forest', 'mainland', 'town', 'beach','asia_east','asia_southeast','asia_coast'];
const D28F_SEA = ['sea', 'reef'];

function d28fReady() { return typeof scanData015D4 !== 'undefined' && !!scanData015D4[K28F('azalea')]; }
function d28fLoad() {
  const s = document.createElement('script'); s.src = 'data/models28f.js'; s.async = false;
  s.onload = () => { D28F_LOADED = Date.now(); bound = null; setTimeout(d29cLoad, 1400); };
  s.onerror = () => { if (++D28F_TRIES < 4) setTimeout(d28fLoad, 2600); };
  document.body.appendChild(s);
}
/* No.015-D28-F (Build 5): keep the payload out of the boot window.
   The field's own deferred data (D26 queue) and its first frames own the main thread;
   the CC0 models are scenery, so they wait for a quiet, visible, menu-closed moment.
   What is drawn does not change — only when the payload is fetched and bound. */
let D28F_WAIT = null;
function d28fQuiet() {
  if (D28F_LOADED) return false;
  if (document.hidden || previewMode || !gl) return false;
  if (typeof busy !== 'undefined' && busy) return false;
  if (typeof $ === 'function' && $('quickMenu') && !$('quickMenu').hidden) return false;
  if (typeof d26Pending !== 'undefined' && (d26Pending.length > 0 || d26Busy)) return false;
  return true;
}
function d28fWaitForQuiet() {
  clearTimeout(D28F_WAIT);
  D28F_WAIT = setTimeout(() => {
    if (D28F_LOADED) return;
    if (!d28fQuiet()) return d28fWaitForQuiet();
    const go = () => { if (D28F_LOADED) return; if (!d28fQuiet()) return d28fWaitForQuiet(); d28fLoad(); };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, {timeout: 3000});
    else setTimeout(go, 400);
  }, 1200);
}
window.addEventListener('load', () => d28fWaitForQuiet());
/* No.015-D29-C: second CC0 payload (21 models). Same lazy, quiet-moment loading, and it
   only adds scenery bundles, so a missing file leaves the D29-B world unchanged. */
let D29C_LOADED = 0, D29C_TRIES = 0;
function d29cLoad() {
  if (D29C_LOADED || !D28F_LOADED) return;
  const s = document.createElement('script'); s.src = 'data/models29c.js'; s.async = false;
  s.onload = () => { D29C_LOADED = Date.now(); bound = null; };
  s.onerror = () => { if (++D29C_TRIES < 4) setTimeout(d29cLoad, 2600); };
  document.body.appendChild(s);
}
window.d29cStatus = () => ({loaded: !!D29C_LOADED, tries: D29C_TRIES,
  bundles: typeof scanData015D4 === 'undefined' ? 0 : Object.keys(scanData015D4).filter(k => k.startsWith('d28f-') && D29C_BUNDLES.includes(k.slice(5))).length,
  draws: Object.fromEntries(Object.entries(d28fDraws).filter(([k]) => D29C_BUNDLES.includes(k))),
  tris: Object.fromEntries(Object.entries(d28fTris).filter(([k]) => D29C_BUNDLES.includes(k)))});
const D29C_BUNDLES = ['stonefish','lionfish','blueRingOcto','coneShell','stingray','seaKrait','kingCobra','giantHornet','blackWidow','lilyValley','foxglove','elephantEar','flyAgaric','moonJelly','porcupinefish','morayEel','seaFan','treeFern','oysterMushroom','mossyBoulder','monarch'];

/* ---------- placement plans: deterministic, one per zone, cached ---------- */
const d28fPlan = {};
function d28fWet(zone, x, z) {
  if (water27C(zone, x, z)) return true;
  for (let i = 0; i < 8; i++) {
    const a = i * .785, r = 2.6 + (i % 2) * 1.6;
    if (water27C(zone, x + Math.cos(a) * r, z + Math.sin(a) * r)) return true;
  }
  return false;
}
function d28fDeadwood(zone, x, z) {
  return logList27C(zone).some(l => Math.hypot(l.x - x, l.z - z) < 3.4) ||
    stoneList27C(zone).some(o => o.kind === 'stump' && Math.hypot(o.x - x, o.z - z) < 3.0);
}
function d28fFree(zone, x, z) {
  if (water27C(zone, x, z) || Land.hit(zone, x, z) || Land.path(zone, x, z)) return false;
  if (Math.hypot(x - 5.5, z - 5.5) < 4.5) return false;
  if (fieldEntriesD18(zone).some(e => Math.hypot(e.x - x, e.z - z) < 1.5)) return false;
  return true;
}
function planLand28F(zone) {
  const list = [], specs = Object.keys(D28F_SPEC).filter(k => D28F_SPEC[k].zones.includes(zone) && D28F_SPEC[k].floor === 'land' && k !== 'scorpion'), E = fieldSizeD26(zone);
  const step = zone==='asia_southeast'?5:zone==='asia_coast'?7:6;
  for (let ix = 0; ix < Math.ceil(E / step); ix++) for (let iz = 0; iz < Math.ceil(E / step); iz++) {
    const seed = ix * 7919 + iz * 104729 + zone.length * 37;
    const x = ix * step + step * (.12 + .76 * rnd013(seed)), z = iz * step + step * (.12 + .76 * rnd013(seed + 11));
    if (x < 1.2 || z < 1.2 || x > E - 2 || z > E - 2) continue;
    if (!d28fFree(zone, x, z)) continue;
    const want = [];
    for (const k of specs) {
      const s = D28F_SPEC[k];
      if (s.wet && !d28fWet(zone, x, z)) continue;
      if (s.deadwood && !d28fDeadwood(zone, x, z)) continue;
      if (k.startsWith('shiitake') && d28fWet(zone, x, z)) continue;
      want.push([k, s.weight]);
    }
    if (!want.length) continue;
    const total = want.reduce((a, b) => a + b[1], 0);
    let pick = rnd013(seed + 53) * total, key = want[0][0];
    for (const [k, w] of want) { pick -= w; if (pick <= 0) { key = k; break; } }
    const s = D28F_SPEC[key], h = s.h[0] + (s.h[1] - s.h[0]) * rnd013(seed + 97);
    list.push({bundle: key, x, z, h, a: rnd013(seed + 149) * 6.283, near: s.near, far: s.far, max: s.max,
      motion: s.motion || 0, alpha: s.alpha || 1, floor: 'land'});
  }
  // tide pools keep a sea urchin and a cone shell of their own
  if (zone === 'beach') for (const q of GEO27C.pools || []) {
    const s = D28F_SPEC.urchin, a = (q.x * 7 + q.z * 11) % 6.283;
    list.push({bundle: 'urchin', x: q.x + Math.cos(a) * q.r * .45, z: q.z + Math.sin(a) * q.r * .45,
      h: .22, a: a * 1.7, near: s.near, far: s.far, max: 1, motion: 0, alpha: 1, floor: 'pool'});
  }
  return list;
}
function planSea28F(zone) {
  const list = [], obs = (Ocean.obstacles || []).slice();
  // coral gardens: three heads per reef obstacle, further out than the D27-C procedural ring
  for (const o of obs) {
    const seed = Math.round(o.x * 13 + o.z * 29);
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + seed * .37, r = 2.6 + ((seed + i * 7) % 3) * 1.1;
      const x = o.x + Math.cos(a) * r, z = o.z + Math.sin(a) * r;
      const key = i === 1 ? 'tableCoral' : (seed + i) % 2 ? 'staghorn' : 'elkhorn';
      const s = D28F_SPEC[key], h = s.h[0] + (s.h[1] - s.h[0]) * rnd013(seed + i * 17);
      list.push({bundle: key, x, z, h, a: seed * .31 + i, near: s.near, far: s.far, max: s.max, floor: 'reef', motion: 0, alpha: 1});
    }
    if (seed % 3 === 0) {
      const x = o.x + Math.cos(seed * .7) * 4.2, z = o.z + Math.sin(seed * .7) * 4.2, s = D28F_SPEC.anemone;
      list.push({bundle: 'anemone', x, z, h: s.h[0] + .12, a: seed * .17, near: s.near, far: s.far, max: s.max, floor: 'reef', motion: 1, alpha: 1});
    }
  }
  // open water: jellyfish and one barracuda per few cells (kept inside the playable field)
  const E = fieldSizeD26(zone) - 3;
  for (let ix = 0; ix < 9; ix++) for (let iz = 0; iz < 9; iz++) {
    const seed = ix * 6151 + iz * 4099;
    const x = Math.min(E, 6 + ix * (E - 8) / 9 + rnd013(seed) * 4), z = Math.min(E, 6 + iz * (E - 8) / 9 + rnd013(seed + 7) * 4);
    if ((seed + zone.length) % 11 === 0) {
      const s = D28F_SPEC.barracuda;
      list.push({bundle: 'barracuda', x, z, h: s.h[0] + .2, a: rnd013(seed + 23) * 6.283, near: s.near, far: s.far, max: s.max, floor: 'swim', motion: 0, alpha: 1, swim: .55, phase: rnd013(seed + 31) * 6.283});
    } else if ((seed + zone.length) % 7 === 0) {
      const s = D28F_SPEC.jellyfish;
      list.push({bundle: 'jellyfish', x, z, h: s.h[0] + .1, a: rnd013(seed + 41) * 6.283, near: s.near, far: s.far, max: s.max, floor: 'float', motion: 2, alpha: .82, phase: rnd013(seed + 43) * 6.283});
    } else if ((seed + zone.length) % 5 === 0) {
      const s = D28F_SPEC.urchin;
      list.push({bundle: 'urchin', x, z, h: s.h[0] + .08, a: rnd013(seed + 59) * 6.283, near: s.near, far: s.far, max: s.max, floor: 'sand', motion: 0, alpha: 1});
    }
  }
  /* D29-C: reef life and sand residents around the existing obstacles. Each bundle is
     distance-capped by D28F_SPEC.max, so density rises without an unbounded draw count. */
  for (const o of obs) {
    const seed = Math.round(o.x * 17 + o.z * 31);
    const put = (key, r, ang, h, floor) => {
      const s = D28F_SPEC[key], x = o.x + Math.cos(ang) * r, z = o.z + Math.sin(ang) * r;
      list.push({bundle: key, x, z, h, a: ang + 1.2, near: s.near, far: s.far, max: s.max, floor,
        motion: s.motion || 0, alpha: s.alpha || 1, swim: s.swim || 0, phase: (seed % 628) / 100});
    };
    put('seaFan', 4.6 + (seed % 3) * .5, seed * .23, .55 + (seed % 4) * .06, 'reef');
    put('stonefish', 2.1, seed * .41 + 1.1, .36, 'reef');
    put('blueRingOcto', 1.7, seed * .53, .2, 'reef');
    put('lionfish', 3.4, seed * .37 + 2.4, .52, 'swim');
    if (seed % 2) put('morayEel', 3.9, seed * .61 + .8, .58, 'reef');
    if (seed % 3 === 0) put('coneShell', 1.9, seed * .71 + 2.0, .14, 'sand');
  }
  for (let ix = 0; ix < 9; ix++) for (let iz = 0; iz < 9; iz++) {
    const seed = ix * 7331 + iz * 3571 + 29, E2 = fieldSizeD26(zone) - 4;
    const x = Math.min(E2, 5 + ix * (E2 - 6) / 9 + rnd013(seed) * 3.5), z = Math.min(E2, 5 + iz * (E2 - 6) / 9 + rnd013(seed + 3) * 3.5);
    const pick = (seed * 7 + zone.length) % 17;
    if (pick === 0) list.push({bundle: 'stingray', x, z, h: .62, a: rnd013(seed) * 6.283, near: 10, far: 20, max: 1, floor: 'sand', motion: 0, alpha: 1, swim: .7, phase: rnd013(seed + 5) * 6.283});
    else if (pick === 1) list.push({bundle: 'seaKrait', x, z, h: .95, a: rnd013(seed + 1) * 6.283, near: 10, far: 20, max: 1, floor: 'swim', motion: 0, alpha: 1, swim: .8, phase: rnd013(seed + 9) * 6.283});
    else if (pick === 2) list.push({bundle: 'moonJelly', x, z, h: .42, a: rnd013(seed + 2) * 6.283, near: 9, far: 19, max: 2, floor: 'float', motion: 2, alpha: .8, phase: rnd013(seed + 11) * 6.283});
    else if (pick === 3) list.push({bundle: 'porcupinefish', x, z, h: .42, a: rnd013(seed + 4) * 6.283, near: 8, far: 16, max: 2, floor: 'swim', motion: 0, alpha: 1, swim: .5, phase: rnd013(seed + 13) * 6.283});
  }
  // keep every sea placement inside the playable field
  const lim = fieldSizeD26(zone) - 3;
  for (const p of list) { p.x = Math.max(3, Math.min(lim, p.x)); p.z = Math.max(3, Math.min(lim, p.z)); }
  return list;
}
function plan28F(zone) {
  if (d28fPlan[zone]) return d28fPlan[zone];
  let list = [];
  if (D28F_LAND.includes(zone)) list = planLand28F(zone);
  else if (D28F_SEA.includes(zone)) list = planSea28F(zone);
  return (d28fPlan[zone] = list);
}

/* ---------- residency: keep the models a zone needs, evict the least recently used ---------- */
/* D28-G: strict GPU residency, including pending uploads. */
function d28fMipEligible28G(name,w,h){
 const pot=n=>Number.isInteger(n)&&n>0&&n<=16384&&(n&(n-1))===0;
 return (name.startsWith('d28f-')||name.startsWith('d28j-'))&&pot(w)&&pot(h);
}
const d28fPinned28G=new Set();
function d28fCap(){return S.quality==='low'?0:S.quality==='high'?14:8}
function d28fLive28G(){return Object.keys(scans015D4).filter(k=>k.startsWith('d28f-'))}
function d28fRelease28G(k){
 const v=scans015D4[k];if(!v)return;
 for(const g of v.groups){gl.deleteBuffer(g.vb);gl.deleteBuffer(g.eb)}
 for(const tx of v.textures)if(tx)gl.deleteTexture(tx);
 delete scans015D4[k];delete d28fUsed[k];d28fEvicted.evictions++;bound=null;
}
function d28fTrim28G(limit,protectedKeys=d28fPinned28G){
 let live=d28fLive28G();
 while(live.length>limit){
  const victim=live.filter(k=>!protectedKeys.has(k)).sort((a,b)=>(d28fUsed[a]||0)-(d28fUsed[b]||0))[0];
  if(!victim)return false;
  d28fRelease28G(victim);live=d28fLive28G();
 }
 return true;
}
function ensureModel28F(key,protectedKeys=d28fPinned28G){
 const k=K28F(key);d28fUsed[k]=++D28F_TICK;
 if(scans015D4[k])return !!scans015D4[k].ready;
 if(!scanData015D4[k]||D28F_INITS>=1||document.hidden||d28fCap()===0)return false;
 if(typeof busy!=='undefined'&&busy)return false;
 if(typeof $==='function'&&$('quickMenu')&&!$('quickMenu').hidden)return false;
 if(!d28fTrim28G(d28fCap()-1,protectedKeys))return false;
 D28F_INITS++;initScans015D4([k]);return !!scans015D4[k]?.ready;
}
function d28fPrepare28G(bundle){
 const parts=D28F_SPEC[bundle].parts,protect=new Set([...d28fPinned28G,...parts.map(K28F)]);
 let ready=true;
 for(const p of parts)if(!ensureModel28F(p,protect))ready=false;
 for(const p of parts)if(scans015D4[K28F(p)])d28fPinned28G.add(K28F(p));
 // Never render incomplete multi-material geometry.
 return ready&&parts.every(p=>scans015D4[K28F(p)]?.ready)?parts:[];
}
function d28fBindTextures(key) {
  const s = scans015D4[K28F(key)];
  if (!s) return false;
  let ok = true;
  s.textures.forEach((t, i) => { if (t) { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, t); } else ok = false; });
  return ok;
}
function d28fLodGroups(d, lod) {
  const n0 = (d.lods && d.lods[0]) || d.groups.length, n1 = (d.lods && d.lods[1]) || 0;
  if (lod === 0 || !n1) return [0, n0];
  return [n0, n0 + n1];
}

/* ---------- one model, many instances: texture bind once, geometry reused ---------- */
function drawBundle28F(bundle,items,t){
 const visible=items.map(it=>({...it,y:d28fY(it,t)})).filter(it=>!outside8({radius8:1.4},it.x,it.y,it.z,it.h,it.h,it.h));
 if(!visible.length)return 0;
 const parts=d28fPrepare28G(bundle);if(!parts.length)return 0;
 const alpha=visible[0].alpha||1,translucent=alpha<.99;
 if(translucent)visible.sort((a,b)=>b.dist-a.dist);
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);gl.uniform1f(loc.surfaceD,0);gl.uniform3f(loc.color,1,1,1);
 const drawn=new Set();
 try{
  if(translucent){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
  gl.uniform1f(loc.alpha7,alpha);
  const sortedParts=parts.slice().sort((a,b)=>Number(scanData015D4[K28F(a)].alphaMode==='BLEND')-Number(scanData015D4[K28F(b)].alphaMode==='BLEND'));
  for(const p of sortedParts){
   const s=scans015D4[K28F(p)],d=scanData015D4[K28F(p)];
   const leafBlend=d.alphaMode==='BLEND',leafMask=!leafBlend&&d.alphaCut>0;
   gl.uniform1f(loc.leafAlphaH,leafBlend?2:leafMask?1:0);
   if(leafBlend||translucent){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}else{gl.depthMask(true);gl.disable(gl.BLEND)}
   if(!d28fBindTextures(p))continue;
   gl.uniform1f(loc.roughness,d.rough??1);gl.uniform1f(loc.metallic,d.metal??0);gl.uniform1f(loc.alphaCut,leafBlend?0:d.alphaCut||0);
   for(const it of (leafBlend?visible.slice().sort((a,b)=>b.dist-a.dist):visible)){
    gl.uniform1f(loc.wildMotion6,it.motion||0);gl.uniform3f(loc.pos,it.x,it.y,it.z);gl.uniform3f(loc.sz,it.h,it.h,it.h);gl.uniformMatrix3fv(loc.rotation,false,rotY(it.a));
    const [g0,g1]=d28fLodGroups(d,it.dist<=it.near?0:1);
    for(let gi=g0;gi<g1;gi++){
     const g=s.groups[gi];if(!g)continue;
     gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
     for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
     gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;d28fTris[bundle]=(d28fTris[bundle]||0)+g.count/3;drawn.add(it);
    }
   }
  }
 }finally{
  gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1f(loc.leafAlphaH,0);
  gl.uniform1f(loc.alphaCut,0);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.wildMotion6,0);
  gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;
 }
 if(drawn.size)d28fDraws[bundle]=(d28fDraws[bundle]||0)+drawn.size;
 return drawn.size;
}
/* height above the local ground/sea floor; floating and swimming items keep a fixed depth */
function d28fY(it, t) {
  if (it.floor === 'land' || it.floor === 'pool') {
    const d = scanData015D4[K28F(D28F_SPEC[it.bundle].parts[0])];
    const bs = (d && d.bspan) || [1, 1, 1];
    return groundY27C(S.zone, it.x, it.z) + bs[1] * it.h * .5 + (it.floor === 'pool' ? .01 : 0);
  }
  const floor = Ocean.creatureY({id: 'star', x: it.x, z: it.z});
  if (it.floor === 'reef' || it.floor === 'sand') return floor * .45 + it.h * .12;
  if (it.floor === 'float') return floor * .55 + .55 + .06 * Math.sin(t * .0011 + (it.phase || 0));
  if (it.floor === 'swim') return floor * .6 + .45;
  return floor * .4;
}
/* D28-G: bounded background swimming/drifting, no curriculum changes. */
function d28fPose28G(p,zone,t){
 if(p.floor!=='swim'&&p.floor!=='float')return p;
 const a=t*.001*(p.floor==='swim'?.45:.22)+(p.phase||0),r=p.floor==='swim'?Math.min(.55,p.swim||.55):.22;
 const x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,lim=fieldSizeD26(zone)-1.2;
 if(x<1.2||z<1.2||x>lim||z>lim||Ocean.hit(x,z,d28fY(p,t)))return p;
 return {...p,x,z,a:p.floor==='swim'?Math.atan2(-Math.sin(a),Math.cos(a)):p.a};
}
// D29-B: cached 8m cells; keep exact distance/frustum checks below.
const sceneryGridD29B=new WeakMap();
function nearbySceneryD29B(plan,x,z,r){let g=sceneryGridD29B.get(plan);if(!g){g=new Map();for(const p of plan){const k=Math.floor(p.x/8)+','+Math.floor(p.z/8);if(!g.has(k))g.set(k,[]);g.get(k).push(p)}sceneryGridD29B.set(plan,g)}const out=[];for(let a=Math.floor((x-r)/8);a<=Math.floor((x+r)/8);a++)for(let b=Math.floor((z-r)/8);b<=Math.floor((z+r)/8);b++)for(const p of g.get(a+','+b)||[])if(Math.hypot(p.x-x,p.z-z)<=r)out.push(p);return out}
function d28fBuckets28G(plan,zone,t){
 const buckets=new Map(),high=S.quality==='high';
 for(const original of nearbySceneryD29B(plan,S.x,S.z,30)){
  const p=d28fPose28G(original,zone,t),dist=Math.hypot(p.x-S.x,p.z-S.z);
  if(dist>p.far*(high?1:.75)||outside8({radius8:1.4},p.x,d28fY(p,t),p.z,p.h,p.h,p.h))continue;
  if(!buckets.has(p.bundle))buckets.set(p.bundle,[]);
  buckets.get(p.bundle).push({...p,dist});
 }
 return [...buckets.entries()].map(([bundle,items])=>[bundle,items.sort((a,b)=>a.dist-b.dist).slice(0,D28F_SPEC[bundle].max)]).sort((a,b)=>a[1][0].dist-b[1][0].dist||a[0].localeCompare(b[0]));
}
function modelsD28F(zone,t){
 if(!gl||previewMode||!d28fReady())return;
 D28F_INITS=0;d28fPinned28G.clear();d28fTrim28G(d28fCap());
 if(S.quality==='low')return;
 const selected=d28fBuckets28G(plan28F(zone),zone,t).filter(([b])=>b!=='barracuda').slice(0,S.quality==='high'?9:6);
 // Reserve nearby bundles in distance order before the opaque/translucent passes.
 /* D29-E: one pass splits opaque/translucent instead of two filter passes per frame. */
 const opaqueD29E=[],translucentD29E=[];
 for(const pair of selected){(pair[1][0].alpha||1)>=.99?opaqueD29E.push(pair):translucentD29E.push(pair)}
 for(const [bundle] of selected)d28fPrepare28G(bundle);
 for(const [bundle,items] of opaqueD29E)drawBundle28F(bundle,items,t);
 for(const [bundle,items] of translucentD29E.sort((a,b)=>b[1][0].dist-a[1][0].dist))drawBundle28F(bundle,items,t);
 // D29-B: trees are drawn once by the main render pass.
 showcase28F(t);
}

window.d28fStatus = () => ({
  loaded: !!D28F_LOADED, tries: D28F_TRIES, ready: d28fReady(),
  resident: Object.keys(scans015D4).filter(k => k.startsWith('d28f-')),
  plan: Object.fromEntries(Object.keys(d28fPlan).map(z => [z, d28fPlan[z].length])),
  draws: {...d28fDraws}, tris: {...d28fTris}, evictions: d28fEvicted.evictions,
  models: typeof scanData015D4 === 'undefined' ? 0 : Object.keys(scanData015D4).filter(k => k.startsWith('d28f-')).length,
  lods: typeof scanData015D4 === 'undefined' ? {} : Object.fromEntries(Object.keys(scanData015D4).filter(k => k.startsWith('d28f-')).map(k => [k.slice(5), {
    lods: scanData015D4[k].lods, alphaCut: scanData015D4[k].alphaCut, tri: scanData015D4[k].tri,
    bspan: scanData015D4[k].bspan, bundle: scanData015D4[k].bundle,
    lodTri: [0, 1].map(l => scanData015D4[k].groups.filter(g => g.lod === l).reduce((a, g) => a + g.tri, 0)),
    groups: scanData015D4[k].groups.length}]))
});
window.d28fPlan28F = z => plan28F(z);
window.d28fBundles = () => Object.keys(D28F_SPEC);
window.sceneReset28F = () => { for (const k in d28fDraws) delete d28fDraws[k]; for (const k in d28fTris) delete d28fTris[k]; };

/* QA hook: keep one bundle drawn a fixed distance in front of the camera at a chosen size.
   Used by the D28-F capture script and the test suite; the game loop never sets it. */
let d28fShow = null;
window.d28fShowcase = (bundle, size, dist) => {
  if (!D28F_SPEC[bundle]) return false;
  d28fShow = {bundle, size: size || 1, dist: dist || 3.2};
  return true;
};
window.d28fShowcaseOff = () => { d28fShow = null; };
function showcase28F(t) {
  if (!d28fShow || !gl || !d28fReady()) return;
  const a = typeof viewYaw27C === 'function' ? viewYaw27C() : 0;
  const it = {bundle: d28fShow.bundle, x: S.x - Math.sin(a) * d28fShow.dist, z: S.z - Math.cos(a) * d28fShow.dist,
    h: d28fShow.size, a: 0, near: 99, far: 999, max: 1, motion: 0, alpha: 1, floor: 'land', dist: 1};
  drawBundle28F(d28fShow.bundle, [it], t);
}


/* No.015-D27-C: high-detail but light scenery layer.
   Everything here is procedural and cached: no new texture or GLB files, so the D26
   split payload (index.html ~23KB, 10 lazy data files) and its frame budget stay intact.
   Functions are called from app/render.js inside render(); nothing runs at parse time. */
function sceneReset27C(){for(const k in scene27C)scene27C[k]=0;if(typeof propCount27C!=='undefined')for(const k in propCount27C)propCount27C[k]=0}
const scene27C={tiles:0,stream:0,pond:0,shore:0,pool:0,log:0,fern:0,sapling:0,reed:0,rock:0,coral:0,fan:0,kelp:0};

/* ---------- ground: displaced, textured 20 m tiles (replaces the flat terrain014B tiles) ---------- */
const tiles27C=new Map();
function tileCachePut27C(key,m){
 tiles27C.set(key,m);
 if(tiles27C.size>14){const old=tiles27C.keys().next().value,om=tiles27C.get(old);if(gl&&om&&om.b){gl.deleteBuffer(om.b);perf8.uploaded--;perf8.bytes-=om.v.length*4;if(bound===om)bound=null}perf8.allocated--;tiles27C.delete(old)}
}
function tileMesh27C(zone,ix,iz){
 const key=zone+':'+ix+':'+iz,hit=tiles27C.get(key);
 if(hit){tiles27C.delete(key);tiles27C.set(key,hit);return hit}
 const N=16,size=20,v=[],H=[];
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*size/N,z=j*size/N;H.push([x,groundY27C(zone,ix*size+x,iz*size+z),z])}
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const a=H[j*(N+1)+i],b=H[j*(N+1)+i+1],c=H[(j+1)*(N+1)+i+1],d=H[(j+1)*(N+1)+i];
  const n=norm(cross([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]]));
  for(const q of [a,b,c,a,c,d])v.push(q[0],q[1],q[2],n[0],n[1],n[2]);
 }
 const m=buffer(v);m.ground=true;m.style015D=S.quality==='low'?1:12;
 tileCachePut27C(key,m);return m;
}
function terrainD27C(zone){
 if(zone==='museum'||isSea(zone)){terrain014B(zone);return}
 if(!gl||previewMode||S.quality==='low'){terrain014B(zone);return}
 const gx=Math.floor(S.x/20),gz=Math.floor(S.z/20),col=zones[zone].ground;
 for(let ix=Math.max(0,gx-1);ix<=Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gx+1);ix++)
  for(let iz=Math.max(0,gz-1);iz<=Math.min(Math.ceil(fieldSizeD26(zone)/20)-1,gz+1);iz++)
   mesh(tileMesh27C(zone,ix,iz),ix*20,0,iz*20,1,1,1,col);
}

/* ---------- water: stream ribbon, ponds, marsh, beach shore, tide pools ---------- */
const streamCache27C={};
function streamSamples27C(zone){
 if(streamCache27C[zone])return streamCache27C[zone];
 const st=GEO27C.streams[zone];if(!st)return (streamCache27C[zone]=[]);
 const total=st.pts.reduce((s,p,i)=>i? s+Math.hypot(p[0]-st.pts[i-1][0],p[1]-st.pts[i-1][1]):0,0);
 const n=Math.max(8,Math.ceil(total/1.15)),out=[];
 for(let i=0;i<=n;i++){const t=i/n,[x,z]=polyPoint27C(st.pts,t),[x2,z2]=polyPoint27C(st.pts,Math.min(1,t+.004));
  const dx=x2-x,dz=z2-z,l=Math.hypot(dx,dz)||1;out.push([x,z,-dz/l,dx/l,Math.hypot(dx,dz)>0?t:t]);}
 return (streamCache27C[zone]=out);
}
function ribbon27C(zone,pts,w,y,color,widthFn){
 const v=[];
 for(let i=0;i<pts.length-1;i++){
  const [x,z,nx,nz]=pts[i],[x2,z2,nx2,nz2]=pts[i+1];
  const w1=widthFn?widthFn(i):w,w2=widthFn?widthFn(i+1):w;
  const A=[x+nx*w1,y,z+nz*w1],B=[x-nx*w1,y,z-nz*w1],C=[x2+nx2*w2,y,z2+nz2*w2],D=[x2-nx2*w2,y,z2-nz2*w2];
  for(const p of [A,C,D,A,D,B])v.push(p[0],p[1],p[2],0,1,0);
 }
 if(!v.length)return null;const m=buffer(v);m.ground=true;m.water27C=true;return m;
}
const waterMesh27C={};
function streamMesh27C(zone){
 if(waterMesh27C[zone])return waterMesh27C[zone];
 const st=GEO27C.streams[zone];if(!st)return null;
 const s=streamSamples27C(zone),wob=i=>st.w*(.82+.18*Math.sin(i*.7)+.06*Math.sin(i*2.3));
 const outer=ribbon27C(zone,s,st.w,0.012,'#3f7d7a',wob);
 const inner=ribbon27C(zone,s,st.w*.30,0.02,'#9dd0c5',i=>st.w*.30*(.8+.2*Math.sin(i*.7)));
 return (waterMesh27C[zone]={outer,inner,pond:null});
}
const pondMesh27C={};
function pondDisc27C(zone,y,color,r,segments=40){
 const key=r+':'+y+':'+color;if(pondMesh27C[key])return pondMesh27C[key];
 const v=[];
 for(let i=0;i<segments;i++){const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;
  const p=[Math.cos(a)*r,y,Math.sin(a)*r],q=[Math.cos(b)*r,y,Math.sin(b)*r];
  for(const t of [[0,y,0],p,q])v.push(t[0],t[1],t[2],0,1,0);}
 const m=buffer(v);m.ground=true;m.water27C=true;return (pondMesh27C[key]=m);
}
const marshCache27C={};
function marshReeds27C(zone){
 if(marshCache27C[zone])return marshCache27C[zone];
 const p=GEO27C.ponds[zone];if(!p)return (marshCache27C[zone]=[]);
 const out=[];
 for(let i=0;i<46;i++){const a=i*2.399+.7,r=p.r+1.1+(i%5)*1.05,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;
  if(water27C(zone,x,z))continue;out.push([x,z,i*.37]);}
 return (marshCache27C[zone]=out);
}
const reedMesh27C={};
function reedClumpMesh27C(){
 if(reedMesh27C.m)return reedMesh27C.m;
 const v=[];
 const stalk=(bx,bz,h,lean,ang,rad,head)=>{
  const dx=Math.cos(ang)*lean,dz=Math.sin(ang)*lean;
  const segs=3;
  for(let i=0;i<segs;i++){
   const t0=i/segs,t1=(i+1)/segs;
   const p0=[bx+dx*t0*t0, h*t0, bz+dz*t0*t0],p1=[bx+dx*t1*t1, h*t1, bz+dz*t1*t1];
   const r0=rad*(1-t0*.55),r1=rad*(1-t1*.55);
   for(let k=0;k<4;k++){
    const a0=k*Math.PI/2,a1=(k+1)*Math.PI/2;
    const A=[p0[0]+Math.cos(a0)*r0,p0[1],p0[2]+Math.sin(a0)*r0],B=[p0[0]+Math.cos(a1)*r0,p0[1],p0[2]+Math.sin(a1)*r0];
    const C=[p1[0]+Math.cos(a1)*r1,p1[1],p1[2]+Math.sin(a1)*r1],D=[p1[0]+Math.cos(a0)*r1,p1[1],p1[2]+Math.sin(a0)*r1];
    const nx=Math.cos((a0+a1)/2),nz=Math.sin((a0+a1)/2);
    for(const q of [A,B,C,A,C,D])v.push(q[0],q[1],q[2],nx,.25,nz);
   }
  }
  if(head){const tip=[bx+dx,h,bz+dz];for(let k=0;k<6;k++){const a0=k*Math.PI/3,a1=(k+1)*Math.PI/3;
   v.push(tip[0]+Math.cos(a0)*rad*1.9,tip[1]-.11,tip[2]+Math.sin(a0)*rad*1.9,tip[0],tip[1]+.16,tip[2],tip[0]+Math.cos(a1)*rad*1.9,tip[1]-.11,tip[2]+Math.sin(a1)*rad*1.9);}}
 };
 for(let i=0;i<7;i++){const a=i*1.1,r=.09+(i%3)*.06;stalk(Math.cos(a)*r,Math.sin(a)*r,.55+i%4*.19,.10+.05*(i%3),a,.016+i%2*.006,i%3===0)}
 const m=buffer(v);return (reedMesh27C.m=m);
}
/* shallow water: translucent so the gravel bed and pebbles read through it */
function drawWaterMesh27C(m,x,y,z,color,alpha){
 if(!m)return;
 if(alpha>=.99||!gl){mesh(m,x,y,z,1,1,1,color);return}
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.uniform1f(loc.alpha7,alpha);
 try{mesh(m,x,y,z,1,1,1,color)}finally{gl.uniform1f(loc.alpha7,1);gl.depthMask(true);gl.disable(gl.BLEND);bound=null;}
}
function waterD27C(zone,t){
 if(zone==='museum')return;
 if(isSea(zone)){reef27C(zone,t);return}
 const wm=streamMesh27C(zone);
 if(wm){bankDraw27C(zone);if(wm.outer)drawWaterMesh27C(wm.outer,0,0,0,'#28636b',.99);if(wm.inner)drawWaterMesh27C(wm.inner,0,0,0,'#9dd0c5',.22);scene27C.stream=1;}
 const p=GEO27C.ponds[zone];
 if(p){
  const m=pondDisc27C(zone,.014,'#1d4b55',p.r,44);drawWaterMesh27C(m,p.x,0,p.z,'#1d4b55',.99);
  const m2=pondDisc27C(zone,.022,'#24565f',p.r*.34,24);drawWaterMesh27C(m2,p.x,0,p.z,'#24565f',.99);
  scene27C.pond=1;
  const reeds=marshReeds27C(zone),rm=reedClumpMesh27C();let n=0;
  for(const [x,z,a] of reeds){const d=Math.hypot(x-S.x,z-S.z);if(d>16||n>=(S.quality==='high'?10:6))continue;
   mesh(rm,x,groundY27C(zone,x,z),z,.9+a*.2,.95+a*.25,.9+a*.2,'#6d8f46',rotY(a));n++}
  scene27C.reed=n;
 }
 if(zone==='beach')beachShore27C(zone,t);
}

/* ---------- beach: whole-width shoreline, foam, wet sand, rock outcrops, tide pools ---------- */
const shoreMesh27C={};
function beachShore27C(zone,t){
 const E=fieldSizeD26(zone);
 if(!shoreMesh27C.strip){
  const mk=(from,to,color)=>{const v=[];for(let x=0;x<E-1;x+=1){
    const w0=from(x),w1=from(x+1),z0=to(x),z1=to(x+1);
    const A=[x,w0,0],B=[x+1,w1,0],C=[x+1,z1,0],D=[x,z0,0];
    for(const p of [A,B,C,A,C,D])v.push(p[0],.03,p[1],0,1,0);}
   const m=buffer(v);m.ground=true;m.water27C=true;return m};
  shoreMesh27C.strip=mk(x=>0,x=>Math.max(.55,shoreW27C(x)-.55),'#3f7f8f');
  shoreMesh27C.shallow=mk(x=>Math.max(.55,shoreW27C(x)-.55),x=>shoreW27C(x),'#6fb2b8');
  shoreMesh27C.foam=mk(x=>shoreW27C(x)-.05,x=>shoreW27C(x)+.06,'#e8f6f0');
  shoreMesh27C.wet=mk(x=>shoreW27C(x)+.06,x=>shoreW27C(x)+1.35,'#c3a469');
 }
 mesh(shoreMesh27C.strip,0,0,0,1,1,1,'#3f7f8f');
 mesh(shoreMesh27C.shallow,0,0,0,1,1,1,'#6fb2b8');
 mesh(shoreMesh27C.foam,0,0,0.001+0.002*Math.sin(t*.0016),1,1,1,'#e8f6f0');
 mesh(shoreMesh27C.wet,0,0,0,1,1,1,'#c3a469');
 scene27C.shore=1;
 let pools=0,rocks=0;
 for(const r of GEO27C.rocksBeach){const d=Math.hypot(r.x-S.x,r.z-S.z);if(d>26)continue;
  if(rocks<(S.quality==='high'?6:3)){rockDraw11(r.x,r.z,r.s*1.5,r.s*.75,r.s*1.3);rocks++;scene27C.rock=rocks}}
 for(const q of GEO27C.pools){const d=Math.hypot(q.x-S.x,q.z-S.z);if(d>24||pools>=4)continue;
  const m=pondDisc27C(zone,.028,'#4d8b93',q.r,20);mesh(m,q.x,0,q.z,1,1,1,'#4d8b93');pools++;scene27C.pool=pools;}
 // shoreline grass tufts on the dry sand
 for(let i=0;i<10;i++){const x=S.x-9+i*2.1,z=shoreW27C(S.x-9+i*2.1)+1.9+((i*7)%3)*.5;if(z>E-2)continue;
  if(Land.hit(zone,x,z))continue;limb([x,groundY27C(zone,x,z),z],[x+.05,.30+groundY27C(zone,x,z),z+.02],.012,'#88a15c');}
}

/* ---------- fallen logs (also solid props, see main.js) ---------- */
function logsD27C(zone,t){
 if(!['forest','mainland','town','beach'].includes(zone))return;
 const list=logList27C(zone);let n=0;
 for(const l of list){const d=Math.hypot(l.x-S.x,l.z-S.z);if(d>15||n>=3)continue;
  const y=groundY27C(zone,l.x,l.z),c=Math.cos(l.a),s=Math.sin(l.a),half=l.len/2;
  const ax=l.x-c*half,az=l.z-s*half,bx=l.x+c*half,bz=l.z+s*half;
  if(n<2&&propsReady27C()&&ensureProp27C('trunk')){const dd=scanData015D4.trunk,g=dd.groups[0],spanY=(g.span||[1,.1,1])[1];
   if(d<17&&drawProp27C('trunk',0,l.x,groundY27C(zone,l.x,l.z)+spanY*l.len*.5,l.z,l.len,l.a)){n++;scene27C.log++;propCount27C.trunk++;continue}}
  if(n===0&&S.quality==='high'&&d<7){if(drawNatureG('log',0,l.x,y+.01,l.z,1,1,l.a)){n++;scene27C.log++;continue}}
  limb([ax,y+l.r*.7,az],[bx,y+l.r*.7,bz],l.r*.92,'#6b5133',l.r*.8);
  ball(ax,y+l.r*.75,az,l.r*.5,l.r*.46,l.r*.5,'#7d6440');
  ball(bx,y+l.r*.75,bz,l.r*.5,l.r*.46,l.r*.5,'#7d6440');
  for(let k=0;k<3;k++){const f=.25+k*.24,x=l.x-c*half*(1-f*2),z=l.z-s*half*(1-f*2),a=l.a+1.15+k*.5;
   limb([x,y+l.r*.9,z],[x+Math.cos(a)*.34,y+l.r*1.5,z+Math.sin(a)*.34],.045,'#5d452e');}
  ball(l.x-c*.1,y+l.r*1.02,l.z-s*.1,l.r*1.5,.10,l.r*1.5,'#5d7a3c');
  ball(l.x+c*.8,y+l.r*.95,l.z+s*.8,l.r*1.05,.09,l.r*1.05,'#557034');
  limb([l.x+c*.3,y+l.r*1.35,l.z+s*.3],[l.x+c*.34,y+l.r*1.9,l.z+s*.32],.03,'#4e6b34');
  n++;scene27C.log++;
 }
}

/* ---------- understorey: extra ferns, saplings and shrubs between the 8 m prop grid ---------- */
function understory27C(zone,t){
 if(!['forest','mainland','asia_east','asia_southeast'].includes(zone)||S.quality==='low')return;
 const low=S.quality!=='high',cap=low?5:9;
 let fern=0,tree=0;
 const gx=Math.floor(S.x/4),gz=Math.floor(S.z/4);
 for(let ix=Math.max(0,gx-3);ix<=gx+3;ix++)for(let iz=Math.max(0,gz-3);iz<=gz+3;iz++){
  if(ix<0||iz<0||ix*4>=fieldSizeD26(zone)||iz*4>=fieldSizeD26(zone))continue;
  const seed=ix*911+iz*577+zone.length*31;
  const x=ix*4+.4+3.2*rnd013(seed),z=iz*4+.4+3.2*rnd013(seed+13),d=Math.hypot(x-S.x,z-S.z);
  if(d<2.2||d>13)continue;
  if(water27C(zone,x,z)||Land.hit(zone,x,z)||Land.path(zone,x,z))continue;
  if(fieldEntriesD18(zone).some(e=>Math.hypot(e.x-x,e.z-z)<1.1))continue;
  if(logList27C(zone).some(l=>Math.hypot(l.x-x,l.z-z)<1.2))continue;
  const kind=Math.floor(rnd013(seed+29)*6);
  const y=groundY27C(zone,x,z);
  if(kind===0&&tree<3){tree7(x,z,2.1+1.5*rnd013(seed+7),seed*.31,2);scene27C.sapling++;continue}
  if((kind===1||kind===2)&&fern<cap){fernE(x,z,.42+.35*rnd013(seed+17),seed*.41);scene27C.fern++;continue}
  if(kind===3&&fern<cap){ball(x,y+.16,z,.36,.20,.34,'#416f38');ball(x+.14,y+.26,z-.1,.24,.15,.22,'#548447');scene27C.fern++;continue}
  if(kind===4&&fern<cap){mesh(detail015D2.fern,x,y+.02,z,.34,.34,.34,'#3f6f3d',rotY(seed*.27));scene27C.fern++;continue}
 }
}

/* ---------- coral reef enrichment ---------- */
const reefCache27C={};
function reefGardens27C(zone){
 if(reefCache27C[zone])return reefCache27C[zone];
 const out=[];
 for(const o of Ocean.obstacles){
  const seed=Math.round(o.x*7+o.z*13);
  for(let i=0;i<4;i++){const a=i*1.57+seed*.7,r=1.5+((seed+i*3)%3)*1.0;
   out.push({x:o.x+Math.cos(a)*r,z:o.z+Math.sin(a)*r,a:a+seed*.3,s:.7+((seed+i)%4)*.18,kind:(seed+i*5)%5});}
 }
 /* D29-E: reef life across the whole field, not only around the base-camp rocks.
    Deterministic, decorative only (no collider, no quiz item), drawn under the same caps. */
 const E=fieldSizeD26(zone)||160;
 for(let gx=8;gx<E;gx+=8)for(let gz=8;gz<E;gz+=8){
  const h1=rnd013(gx*3.7+gz*1.3),h2=rnd013(gx*1.9+gz*4.1);
  if(h1<.30)continue;
  const x=gx+8+(h1-.5)*6,z=gz+8+(h2-.5)*6;
  if(Ocean.obstacles.some(o=>Math.hypot(o.x-x,o.z-z)<2.2))continue;
  out.push({x,z,a:h2*6.283,s:.8+h1*.5,kind:Math.floor(h2*5)});
 }
 return (reefCache27C[zone]=out);
}
/* one merged low-poly coral head (spheres + stubs) so a garden costs one draw per coral */
let coralHeadMesh27C=null,coralFanMesh27C=null;
function coralHeadGeo27C(){
 if(coralHeadMesh27C)return coralHeadMesh27C;
 const v=[];
 const addSphere=(cx,cy,cz,r)=>{
  for(let i=0;i<sphere.length;i+=6){const x=sphere[i]*r+cx,yy=sphere[i+1]*r+cy,z=sphere[i+2]*r+cz;
   v.push(x,yy,z,sphere[i+3],sphere[i+4],sphere[i+5]);}
 };
 const K=7;
 for(let i=0;i<K;i++){
  const a=i*2.399,r=i===0?0:.14+.05*(i%3),yy=.08+(i===0?.06:.10+(i%4)*.075),rr=i===0?.17:.10+(i%3)*.028;
  addSphere(Math.cos(a)*r,yy,Math.sin(a)*r,rr);
 }
 coralHeadMesh27C=buffer(v);coralHeadMesh27C.style015D=0;return coralHeadMesh27C;
}
function coralFanGeo27C(){
 if(coralFanMesh27C)return coralFanMesh27C;
 const v=[];
 for(let i=0;i<9;i++){
  const a=-1.15+i*.287,len=.34+.12*(i%3),w=.045;
  const tip=[Math.cos(a)*len,len*.92,Math.sin(a)*len];
  const L=[-w,0,0],R=[w,0,0];
  const n=norm(cross([tip[0]-L[0],tip[1]-L[1],tip[2]-L[2]],[R[0]-L[0],R[1]-L[1],R[2]-L[2]]));
  for(const q of [L,R,tip])v.push(q[0],q[1],q[2],n[0],n[1],n[2]);
 }
 coralFanMesh27C=buffer(v);coralFanMesh27C.style015D=0;return coralFanMesh27C;
}
function coralFan27C(x,y,z,s,a,color,t){
 for(let i=0;i<5;i++){const b=a-.45+i*.22,lean=.34*s;
  limb([x,y,z],[x+Math.cos(b)*lean*(1+.06*Math.sin(t*.0013+i)),y+s*(.62+.12*Math.sin(i*2)),z+Math.sin(b)*lean*(1+.06*Math.cos(t*.0011+i))],.028*s,color);
  ball(x+Math.cos(b)*lean,y+s*(.64+.12*Math.sin(i*2)),z+Math.sin(b)*lean,.09*s,.07*s,.09*s,color);}
}
function branchCoral27C(x,y,z,s,a,color){
 for(let i=0;i<3;i++){const b=a+i*2.1;
  const p=[x+Math.cos(b)*.26*s,y+.30*s,z+Math.sin(b)*.26*s];
  limb([x,y,z],p,.05*s,color);
  for(let k=-1;k<=1;k++){const q=[p[0]+Math.cos(b+k*.6)*.17*s,y+.50*s+Math.abs(k)*.06*s,p[2]+Math.sin(b+k*.6)*.17*s];
   limb(p,q,.032*s,color);ball(q[0],q[1],q[2],.05*s,.05*s,.05*s,color);}}
}
function reef27C(zone,t){
 if(S.quality==='low')return;
 const list=reefGardens27C(zone);let coral=0,fan=0;
 for(const c of list){const d=Math.hypot(c.x-S.x,c.z-S.z);if(d>24)continue;
  const y=Ocean.creatureY({id:'star',x:c.x,z:c.z})*.35+.04,s=c.s*1.75;
  if(c.kind<=1){if(coral<(S.quality==='high'?11:7)){mesh(coralHeadGeo27C(),c.x,y,c.z,s*.9,s*.9,s*.9,c.kind?'#d4718f':'#d98a5c',rotY(c.a));coral++;scene27C.coral++}}
  else if(c.kind===2){if(fan<(S.quality==='high'?8:5)){mesh(coralFanGeo27C(),c.x,y,c.z,s*1.1,s*1.1,s*1.1,'#b0618a',rotY(c.a+Math.sin(t*.0007+c.x)*.05));fan++;scene27C.fan++}}
  else if(c.kind===3){if(coral<(S.quality==='high'?11:7)){for(let k=0;k<4;k++){const a=c.a+k*1.7;
    limb([c.x,y,c.z],[c.x+Math.cos(a)*.13,y+s*.62,c.z+Math.sin(a)*.13],.055*s,'#c9ad72');
    ball(c.x+Math.cos(a)*.13,y+s*.66,c.z+Math.sin(a)*.13,.08*s,.08*s,.08*s,'#9d854f')}
   coral++;scene27C.coral++}}
  else{if(coral<(S.quality==='high'?11:7)){ball(c.x,y+.12,c.z,.34*s,.26*s,.34*s,'#a98a55');
   for(let k=0;k<7;k++){const a=k*.897;limb([c.x,y+.18,c.z],[c.x+Math.cos(a)*.26*s,y+s*.42,c.z+Math.sin(a)*.26*s],.018,'#d8b878')}
   coral++;scene27C.coral++}}
 }
 // sea fans / kelp sway with the same clock as the ocean
 for(const c of list){const d=Math.hypot(c.x-S.x,c.z-S.z);if(d>18)continue;
  if(c.kind===2)continue;
  const y=Ocean.creatureY({id:'star',x:c.x,z:c.z})*.2+.02;
  if(scene27C.kelp<8){limb([c.x,y,c.z],[c.x+Math.sin(t*.0011+c.x)*.16,y+.58,c.z+Math.cos(t*.0009+c.z)*.13],.024,'#568257');scene27C.kelp++}
 }
}
let wildTries015D6=0;

/* ---------- CC0 prop payload (data/scenery27c.js): dead trunk, stump, roots, moss rocks,
   wetland/forest ground materials. Loaded lazily and independently of the D26 queue so the
   10-file D26 payload contract and its first-paint budget stay untouched. ---------- */
let D27C_LOADED=0,D27C_TRIES=0;
const bankCache27C={},propCount27C={trunk:0,rocks:0,stump:0,roots:0,bank:0};
function propsReady27C(){return typeof scanData015D4!=='undefined'&&!!scanData015D4.trunk}
function ensureProp27C(key){
 if(!propsReady27C()||!scanData015D4[key])return false;
 if(!scans015D4[key])initScans015D4([key]);
 return !!scans015D4[key]?.ready;
}
function d27cLoad(){
 const s=document.createElement('script');s.src='data/scenery27c.js';s.async=false;
 s.onload=()=>{D27C_LOADED=Date.now();bound=null;};
 s.onerror=()=>{if(++D27C_TRIES<4)setTimeout(d27cLoad,2600);};
 document.body.appendChild(s);
}
window.addEventListener('load',()=>setTimeout(d27cLoad,320));
window.d27cStatus=()=>({loaded:!!D27C_LOADED,tries:D27C_TRIES,keys:propsReady27C()?Object.keys(scanData015D4).filter(k=>['trunk','stump','roots','rocks','bed083','floor037'].includes(k)):[],draws:{...propCount27C},tris:propsReady27C()?Object.fromEntries(['trunk','stump','roots','rocks'].filter(k=>scanData015D4[k]).map(k=>[k,scanData015D4[k].tri])):{},bytes:{scenery27c:0}});

function uploadTex27C(o){
 if(!gl||!o||!o.v.length)return null;
 const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o.v),gl.STATIC_DRAW);
 const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(o.idx),gl.STATIC_DRAW);
 perf8.allocated++;bound=null;
 return {vb,eb,count:o.idx.length};
}
function drawTexItem27C(key,item,x,y,z,color){
 const s=scans015D4[key];if(!gl||previewMode||!s?.ready||!item)return false;
 const d=scanData015D4[key];
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.wildMotion6,0);
 try{
  gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,1,1,1);gl.uniformMatrix3fv(loc.rotation,false,unit);
  gl.uniform3fv(loc.color,rgb(color||'#ffffff'));gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);
  gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,d.rough??1);gl.uniform1f(loc.metallic,d.metal??0);
  s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});
  gl.bindBuffer(gl.ARRAY_BUFFER,item.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,item.eb);
  for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
  gl.drawElements(gl.TRIANGLES,item.count,gl.UNSIGNED_SHORT,0);
  stats015B.draws++;stats015B.triangles+=item.count/3;stats015B.textured++;
  return true;
 }finally{gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}
}
function drawProp27C(key,gi,x,y,z,size,angle){
 const s=scans015D4[key];if(!gl||previewMode||!s?.ready)return false;
 const d=scanData015D4[key],g=s.groups&&s.groups[gi];if(!g)return false;
 if(outside8({radius8:1.25},x,y,z,size,size,size))return false;
 gl.uniform1f(loc.scan4,2);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.wildMotion6,0);
 try{
  gl.uniform3f(loc.pos,x,y,z);gl.uniform3f(loc.sz,size,size,size);gl.uniformMatrix3fv(loc.rotation,false,rotY(angle));
  gl.uniform3f(loc.color,1,1,1);gl.uniform1f(loc.rockMix,0);gl.uniform1f(loc.windD,0);
  gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.roughness,d.rough??1);gl.uniform1f(loc.metallic,d.metal??0);
  s.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE1+i);gl.bindTexture(gl.TEXTURE_2D,t)});
  gl.bindBuffer(gl.ARRAY_BUFFER,g.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.eb);
  for(const [a,n,o] of [[pp,3,0],[nn,3,12],[uv4Loc,2,24],[tan4Loc,4,32]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,48,o)}
  gl.drawElements(gl.TRIANGLES,g.count,gl.UNSIGNED_SHORT,0);
  stats015B.draws++;stats015B.triangles+=g.count/3;stats015B.textured++;
  return true;
 }finally{gl.uniform1f(loc.scan4,0);gl.disableVertexAttribArray(uv4Loc);gl.disableVertexAttribArray(tan4Loc);gl.vertexAttrib2f(uv4Loc,0,0);gl.vertexAttrib4f(tan4Loc,1,0,0,1);gl.activeTexture(gl.TEXTURE0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);bound=null;}
}
/* wet gravel bank (Ground083) and mossy bank/floor (Ground037), following the relief */
function bankTex27C(zone){
 const key=zone;if(bankCache27C[key])return bankCache27C[key];
 const st=GEO27C.streams[zone];if(!st)return null;
 const smp=streamSamples27C(zone),uv={inner:2.4,outer:3.6};
 const mk=(from,to,uvDiv)=>{
  const v=[],idx=[];let n=0;
  for(let i=0;i<smp.length-1;i++){
   const [x,z,nx,nz]=smp[i],[x2,z2,nx2,nz2]=smp[i+1];
   const w1=st.w*from(i),w2=st.w*from(i+1),W1=st.w*to(i),W2=st.w*to(i+1);
   const A=[x+nx*w1,z+nz*w1],B=[x+nx*W1,z+nz*W1],C=[x2+nx2*W2,z2+nz2*W2],D=[x2+nx2*w2,z2+nz2*w2];
   const base=n;
   for(const p of [A,B,C,D]){const y=groundY27C(zone,p[0],p[1])+.006;v.push(p[0],y,p[1],0,1,0,p[0]/uvDiv,p[1]/uvDiv,1,0,0,1);n++}
   idx.push(base,base+1,base+2,base,base+2,base+3);
  }
  return {v,idx};
 };
 const out={bed:uploadTex27C(mk(()=>0,i=>1.06,2.2)),inner:uploadTex27C(mk(()=>1.02,i=>1.55,uv.inner)),outer:uploadTex27C(mk(i=>1.45,i=>3.10,uv.outer))};
 bankCache27C[key]=out;return out;
}
function bankDraw27C(zone){
 const b=bankTex27C(zone);if(!b)return;
 let any=false;
 if(ensureProp27C('bed083')){if(drawTexItem27C('bed083',b.bed,0,0,0,'#ffffff'))any=true;if(drawTexItem27C('bed083',b.inner,0,0,0,'#ffffff'))any=true;}
 if(ensureProp27C('floor037')&&drawTexItem27C('floor037',b.outer,0,0,0,'#ffffff'))any=true;
 if(any)propCount27C.bank=1;
}
/* mossy stones, stumps, roots and the CC0 trunk replacing the procedural log */
function propsDetail27C(zone,t){
 if(!propsReady27C()||!gl||previewMode)return;
 const stumps=stoneList27C(zone).filter(o=>o.kind==='stump'),stones=stoneList27C(zone).filter(o=>o.kind==='mrock');
 if(ensureProp27C('rocks')){
  const d=scanData015D4.rocks;let n=0;
  for(const o of stones){const dist27=Math.hypot(o.x-S.x,o.z-S.z);if(dist27>20||n>=(S.quality==='high'?6:4))continue;
   const g=(o.stone||0)%Math.max(1,d.groups.length),spanY=(d.groups[g].span||[1,.5,1])[1];
   if(drawProp27C('rocks',g,o.x,groundY27C(zone,o.x,o.z)+spanY*o.w*.36,o.z,o.w,o.a||0)){n++;propCount27C.rocks++}}
 }
 if(ensureProp27C('stump')){
  const d=scanData015D4.stump,spanY=(d.groups[0].span||[1,.5,1])[1];let n=0;
  for(const o of stumps){if(Math.hypot(o.x-S.x,o.z-S.z)>18||n>=2)continue;
   if(drawProp27C('stump',0,o.x,groundY27C(zone,o.x,o.z)+spanY*.5*.95,o.z,.95,o.a||0)){n++;propCount27C.stump++}}
 }
 if(ensureProp27C('roots')&&['forest','mainland'].includes(zone)){
  const d=scanData015D4.roots;let n=0;
  for(const o of Land.visible(zone,S.x,S.z,9)){
   if(n>=3)break;if(!['pine','tropical','canopy'].includes(o.kind))continue;
   const dist27=Math.hypot(o.x-S.x,o.z-S.z);if(dist27>8||dist27<2.2)continue;
   const g=Math.abs(Math.round(o.x*13+o.z*7))%d.groups.length,spanY=(d.groups[g].span||[1,.1,1])[1];
   const size=1.5+(Math.abs(o.w*10)%5)*.14;
   if(drawProp27C('roots',g,o.x,groundY27C(zone,o.x,o.z)+spanY*size*.5+.02,o.z,size,o.x*.31+o.z*.17)){n++;propCount27C.roots++}}
 }
}

/* No.015-D29-E: bounded scenery polish. Every mesh below is built once, shared and drawn
   inside a per-frame budget; nothing here adds a collider, a quiz item or a save field.
   - forest: sun shafts, dappled light and leaf-litter clumps
   - town: stone base, red-tile ridge, player-facing windows, shop sign, shisa pair, road dashes
   - sea/reef: light shafts from the surface, drifting marine snow, pale seabed patches      */
const D29E={shafts:0,dapple:0,litter:0,shisa:0,sign:0,roof:0,wall:0,window:0,snow:0,dash:0,sand:0,draws:0,tri:0};
const d29eSrc=new Map();
function d29eMesh(key,build){let m=d29eSrc.get(key);if(!m){m=build();m.d29e=key;d29eSrc.set(key,m)}return m}
function d29eTri(out,a,b,c,n){if(n){for(const p of[a,b,c])out.push(p[0],p[1],p[2],n[0],n[1],n[2]);return}const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],q=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...q)||1;for(const p of[a,b,c])out.push(p[0],p[1],p[2],q[0]/l,q[1]/l,q[2]/l)}
function d29eQuad(out,a,b,c,d,n){d29eTri(out,a,b,c,n);d29eTri(out,a,c,d,n)}
function d29eBox(out,x,y,z,w,h,d){const X=w/2,Y=h/2,Z=d/2,P=(a,b,c)=>[x+a,y+b,z+c];
 d29eQuad(out,P(X,-Y,Z),P(X,-Y,-Z),P(X,Y,-Z),P(X,Y,Z),[1,0,0]);
 d29eQuad(out,P(-X,-Y,-Z),P(-X,-Y,Z),P(-X,Y,Z),P(-X,Y,-Z),[-1,0,0]);
 d29eQuad(out,P(-X,Y,Z),P(X,Y,Z),P(X,Y,-Z),P(-X,Y,-Z),[0,1,0]);
 d29eQuad(out,P(-X,-Y,-Z),P(X,-Y,-Z),P(X,-Y,Z),P(-X,-Y,Z),[0,-1,0]);
 d29eQuad(out,P(-X,-Y,Z),P(X,-Y,Z),P(X,Y,Z),P(-X,Y,Z),[0,0,1]);
 d29eQuad(out,P(X,-Y,-Z),P(-X,-Y,-Z),P(-X,Y,-Z),P(X,Y,-Z),[0,0,-1]);
}
function d29eRand(i,j,k){let h=Math.imul(i+1013,374761393)^Math.imul(j+7919,668265263)^Math.imul(k+17,1442695041);h=Math.imul(h^(h>>>15),2246822519)>>>0;return h/4294967296}
function d29eShaftMesh(){return d29eMesh('shaft',()=>{const v=[];
 /* three crossed, tapered and slanted sheets so a beam reads from any camera angle */
 for(let k=0;k<3;k++){const w=k*Math.PI/3,cw=Math.cos(w),sw=Math.sin(w),B=(x,y)=>[x*cw,y,x*sw],T=(x,y)=>[x*cw+.34,y,x*sw+.20];
  d29eQuad(v,B(-.5,0),B(.5,0),T(.18,1),T(-.18,1),[0,1,0])}
 const m=buffer(v);m.style015D=13;m.layer=3;return m})}
function d29eDiscMesh(style){return d29eMesh('disc'+style,()=>{const v=[],N=14;
 for(let i=0;i<N;i++){const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;d29eTri(v,[0,0,0],[Math.cos(a)*.5,0,Math.sin(a)*.5],[Math.cos(b)*.5,0,Math.sin(b)*.5],[0,1,0])}
 const m=buffer(v);m.style015D=style;m.layer=2;return m})}
function d29eLitterMesh(seed){return d29eMesh('litter'+seed,()=>{const v=[];
 for(let i=0;i<11;i++){const a=d29eRand(seed,i,3)*6.283,r=.18+d29eRand(seed,i,5)*1.35,cx=Math.cos(a)*r,cz=Math.sin(a)*r,
  s=.07+d29eRand(seed,i,7)*.11,w=d29eRand(seed,i,9)*6.283,y=.012+d29eRand(seed,i,11)*.014;
  const ux=Math.cos(w)*s,uz=Math.sin(w)*s,vx=-uz*.55,vz=ux*.55;
  d29eTri(v,[cx-ux, y, cz-uz],[cx+ux, y, cz+uz],[cx+vx, y+.004, cz+vz],[0,1,0])}
  return buffer(v)})}
function d29eShisaMesh(){return d29eMesh('shisa',()=>{const v=[];
 d29eBox(v,0,.075,0,.36,.15,.26);d29eBox(v,0,.27,0,.23,.24,.30);d29eBox(v,0,.45,.03,.21,.15,.21);
 d29eBox(v,-.08,.55,.03,.065,.09,.065);d29eBox(v,.08,.55,.03,.065,.09,.065);
 d29eBox(v,0,.40,-.18,.075,.26,.075);d29eBox(v,0,.42,.12,.11,.035,.13);
 const m=buffer(v);m.style015D=11;m.roughness015D3=.82;return m})}
function d29eSignMesh(){return d29eMesh('sign',()=>{const v=[];
 d29eBox(v,0,.62,0,.07,1.24,.07);d29eBox(v,0,1.16,.055,.62,.42,.035);d29eBox(v,0,1.16,.075,.50,.30,.02);
 const m=buffer(v);m.style015D=0;return m})}
function d29eRoofMesh(){return d29eMesh('roofcap',()=>{const v=[];
 /* red-tile eave frame around the roof base plus the ridge beam (one merged draw) */
 d29eBox(v,0,.06,.5,.99,.12,.10);d29eBox(v,0,.06,-.5,.99,.12,.10);
 d29eBox(v,.5,.06,0,.10,.12,.99);d29eBox(v,-.5,.06,0,.10,.12,.99);
 d29eBox(v,0,.16,0,1.0,.11,.14);
 const m=buffer(v);m.style015D=3;m.roughness015D3=.8;return m})}
function d29eWallMesh(){return d29eMesh('wallbase',()=>{const v=[];
 d29eBox(v,0,.13,.5,.98,.26,.09);d29eBox(v,0,.31,.5,.86,.10,.07);
 const m=buffer(v);m.style015D=11;m.roughness015D3=.9;return m})}
function d29eWindowFrameMesh(cols,rows){return d29eMesh('wf'+cols+'x'+rows,()=>{const v=[],b=.028;
 const quad=(x0,y0,x1,y1,z)=>d29eQuad(v,[x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z],[0,0,1]);
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const cx=(i-(cols-1)/2)/cols,cy=(j-(rows-1)/2)/rows,w=.62/cols,h=.52/rows,x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2;
  quad(x0,y1,x1,y1-b,.05);quad(x0,y0+b,x1,y0,.05);quad(x0,y0,x0+b,y1,.05);quad(x1-b,y0,x1,y1,.05);
  quad(cx-b*.45,y0,cx+b*.45,y1,.052);quad(x0,cy-b*.45,x1,cy+b*.45,.052)}
 const m=buffer(v);m.style015D=0;return m})}
function d29eWindowGlassMesh(cols,rows){return d29eMesh('wg'+cols+'x'+rows,()=>{const v=[],g=.026;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const cx=(i-(cols-1)/2)/cols,cy=(j-(rows-1)/2)/rows,w=.62/cols,h=.52/rows;
  d29eQuad(v,[cx-w/2+g,cy+h/2-g,.06],[cx+w/2-g,cy+h/2-g,.06],[cx+w/2-g,cy-h/2+g,.06],[cx-w/2+g,cy-h/2+g,.06],[0,0,1])}
 const m=buffer(v);m.style015D=0;return m})}
function d29eSnowMesh(){return d29eMesh('snow',()=>{const v=[];
 for(let i=0;i<40;i++){const x=(d29eRand(7,i,1)-.5)*5.4,y=(d29eRand(7,i,2)-.5)*3.0,z=(d29eRand(7,i,3)-.5)*5.4,s=.007+d29eRand(7,i,4)*.012;
  d29eTri(v,[x-s,y,z],[x+s,y,z],[x,y+s,z],[0,1,0])}
 const m=buffer(v);m.style015D=16;m.layer=4;return m})}
function d29eDashMesh(){return d29eMesh('dash',()=>{const v=[];
 for(let i=0;i<9;i++){const z=1+i*1.05;d29eTri(v,[4.94,.045,z],[5.06,.045,z],[5.06,.045,z+.52],[0,1,0]);d29eTri(v,[4.94,.045,z],[5.06,.045,z+.52],[4.94,.045,z+.52],[0,1,0])}
 const m=buffer(v);m.style015D=0;return m})}
function d29eGlow(m,alpha,x,y,z,w,h,d,color,rot){if(!m)return;gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.uniform1f(loc.alpha7,alpha);gl.uniform1f(loc.rockMix,0);mesh(m,x,y,z,w,h,d,color,rot||unit);gl.uniform1f(loc.alpha7,1);gl.depthMask(true);gl.disable(gl.BLEND);D29E.draws++;D29E.tri+=m.count/3}
function d29eCells(r,size,slot){const out=[],cx=Math.floor(S.x/size),cz=Math.floor(S.z/size);
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const h=d29eRand(cx+i,cz+j,slot);if(h<.34)continue;
  out.push({x:(cx+i)*size+size*.5+(d29eRand(cx+i,cz+j,slot+40)-.5)*size*.8,
            z:(cz+j)*size+size*.5+(d29eRand(cx+i,cz+j,slot+80)-.5)*size*.8,
            h,spin:d29eRand(cx+i,cz+j,slot+120)*6.283})}
 return out.sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z))}
function d29eForest(t){
 const q=S.quality==='high',cells=d29eCells(2,7,1);
 const shafts=q?7:5;let n=0;
 for(const c of cells){if(n>=shafts)break;const d=Math.hypot(c.x-S.x,c.z-S.z);if(d<2.4||d>16)continue;
  const h=5.2+c.h*3.2;d29eGlow(d29eShaftMesh(),.14+c.h*.07,c.x,groundY27C(S.zone,c.x,c.z),c.z,1.1+c.h*.8,h,1.1+c.h*.8,'#fff6d8',rotY(c.spin));n++;D29E.shafts++}
 let m=0;
 for(const c of cells){if(m>=shafts)break;const d=Math.hypot(c.x-S.x,c.z-S.z);if(d<1.6||d>14)continue;
  d29eGlow(d29eDiscMesh(14),.13+c.h*.05,c.x,groundY27C(S.zone,c.x,c.z)+.022,c.z,1.1+c.h*1.5,1,1.1+c.h*1.5,'#fdf3c8');m++;D29E.dapple++}
 D29E.litter=0;
 for(const [seed,ox,oz] of [[1,-1.6,1.2],[2,1.9,-1.1]]){const x=S.x+ox,z=S.z+oz;if(Land.hit(S.zone,x,z))continue;
  mesh(d29eLitterMesh(seed),x,groundY27C(S.zone,x,z)+.012,z,1,1,1,seed===1?'#6d5433':'#7a6138',rotY(seed*.7));D29E.litter++;D29E.draws++}
}
function d29eTown(t){
 if(!gl)return;
 const lots=Land.visible('town',S.x,S.z,16).filter(o=>['house','clinic','lab'].includes(o.kind)).sort((a,b)=>Math.hypot(a.x-S.x,a.z-S.z)-Math.hypot(b.x-S.x,b.z-S.z)).slice(0,3);
 for(let i=0;i<lots.length;i++){
  const o=lots[i],d=Math.hypot(o.x-S.x,o.z-S.z);if(d>15)continue;
  const toward=Math.abs(S.x-o.x)>Math.abs(S.z-o.z)?'x':'z',sx=S.x>o.x?1:-1,sz=S.z>o.z?1:-1;
  /* stone base (石垣) and a red-tile ridge on the roof */
  if(d<11){mesh(d29eWallMesh(),o.x,0,o.z+(toward==='z'?sz*o.d*.5:0),o.w*(toward==='z'?1.02:.5),1,1,'#8f8d7c',rotY(toward==='z'?0:Math.PI/2));D29E.wall++;D29E.draws++;
    mesh(d29eRoofMesh(),o.x,o.h+.01,o.z,o.w+.14,1,o.d+.14,i%2?'#8f4a3e':'#985a4b');D29E.roof++;D29E.draws++}
  /* window grids on the one or two faces the player can see, plus a door (shared draws) */
  if(d<14){
   const faces=[];
   if(Math.abs(S.x-o.x)>o.w*.3)faces.push({axis:'x',sgn:S.x>o.x?1:-1});
   if(Math.abs(S.z-o.z)>o.d*.3)faces.push({axis:'z',sgn:S.z>o.z?1:-1});
   if(!faces.length)faces.push({axis:'z',sgn:1});
   for(const f of faces.slice(0,2)){
    const span=f.axis==='z'?o.w:o.d,cols=Math.max(1,Math.min(3,Math.round(span/.95))),rows=Math.max(1,Math.min(3,Math.round(o.h/1.25)));
    const fx2=f.axis==='z'?o.x:o.x+f.sgn*(o.w*.5+.03),fz2=f.axis==='z'?o.z+f.sgn*(o.d*.5+.03):o.z;
    const rot=rotY(f.axis==='z'?(f.sgn>0?0:Math.PI):(f.sgn>0?Math.PI/2:-Math.PI/2));
    const fw=span*.76,fh=Math.min(o.h*.66,rows*1.0),yc=Math.max(.3,o.h*.2+fh*.5);
    mesh(d29eWindowFrameMesh(cols,rows),fx2,yc,fz2,fw,fh,1,'#4f6e74',rot);D29E.window++;D29E.draws++;
    mesh(d29eWindowGlassMesh(cols,rows),fx2,yc,fz2,fw,fh,1,'#a9cdc9',rot);D29E.window++;D29E.draws++;
    if(f===faces[0]&&o.kind!=='lab'&&o.h>.9){const dw=Math.min(.5,span*.22),dh=Math.min(.62,o.h*.44);
     box(fx2,dh/2+.02,fz2,f.axis==='z'?dw:.05,dh,f.axis==='z'?.05:dw,'#5d4a38');D29E.draws++;}
   }
  }
  /* sign, shisa pair and a door awning on the nearest house */
  if(i===0&&d<10){const front=toward==='z'?[o.z+sz*(o.d*.5+.16),o.x]:[o.x+sx*(o.w*.5+.16),o.z];
   const fx=toward==='z'?front[1]:front[0],fz=toward==='z'?front[0]:front[1];
   mesh(d29eSignMesh(),fx,0,fz,1,1,1,'#d8c39a',rotY(toward==='z'?0:Math.PI/2));D29E.sign++;D29E.draws++;
   box(fx,o.h*.42,fz,toward==='z'?.95:.06,.05,toward==='z'?.06:.95,'#6b4a38');D29E.draws++;
   for(const k of[-1,1]){const px=toward==='z'?fx+k*.62:fx, pz=toward==='z'?fz:fz+k*.62;
    mesh(d29eShisaMesh(),px,0,pz,1,1,1,'#cfc6ad',rotY((toward==='z'?0:Math.PI/2)+k*.35));D29E.shisa++;D29E.draws++;
    box(px,.42,pz,.19,.05,.23,'#b8463c');D29E.draws++}}
 }
 if(S.x<20&&S.z<20){mesh(d29eDashMesh(),0,0,0,1,1,1,'#e6e2d2');D29E.dash++;D29E.draws++}
}
function d29eSea(t){
 const q=S.quality==='high',cells=d29eCells(2,7,2),cap=q?7:5;let n=0;
 for(const c of cells){if(n>=cap)break;const d=Math.hypot(c.x-S.x,c.z-S.z);if(d<3||d>17)continue;
  const gy=groundY27C(S.zone,c.x,c.z),h=Math.max(1.1,Math.min(7+c.h*5.5,Ocean.height()-gy-.04));d29eGlow(d29eShaftMesh(),.075+c.h*.055,c.x,gy+.02,c.z,.9+c.h*.55,h,.9+c.h*.55,'#e8fbff',rotY(c.spin));n++;D29E.shafts++}
 d29eGlow(d29eSnowMesh(),.55,S.x+Math.sin(t*.0004)*.4,Ocean.height()+.4+Math.sin(t*.0007)*.1,S.z+Math.cos(t*.0005)*.4,1,1,1,'#e8f7f8');D29E.snow++;
 let s=0;for(const c of cells){if(s>=3)break;const d=Math.hypot(c.x-S.x,c.z-S.z);if(d<1.5||d>12)continue;
  d29eGlow(d29eDiscMesh(15),.18,c.x,groundY27C(S.zone,c.x,c.z)+.03,c.z,1.6+c.h*2.0,1,1.6+c.h*2.0,'#b3d8cc');s++;D29E.sand++}
}
function d29eScene(zone,t){
 for(const k in D29E)D29E[k]=0;
 if(!gl||previewMode||S.quality==='low')return;
 try{
  if(zone==='town')d29eTown(t);
  else if(isSea(zone))d29eSea(t);
  else if(['forest','mainland','asia_east','asia_southeast'].includes(zone))d29eForest(t);
 }catch(e){D29E.error=String(e)}
}
window.d29eStatus=()=>({...D29E,cache:d29eSrc.size,zone:S.zone});

/* Preview / QA hooks: let the test suite frame a fixed camera angle. */
window.setViewYaw27C=v=>{yaw=v};window.viewYaw27C=()=>yaw;
window.sceneryStatus27C=()=>({...scene27C,reefGardens:reefGardens27C('sea').length,streams:Object.keys(GEO27C.streams).length,
 logs:Object.fromEntries(['forest','mainland','town','beach'].map(z=>[z,logList27C(z).length]))});


})();

