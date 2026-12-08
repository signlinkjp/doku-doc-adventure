from pathlib import Path
p=Path(__file__).parent
s=(p/'index.html').read_text()
assert 'meshData015C2=' not in s
code=(p/'scene015c2.js').read_text().replace('/*__ASSET_GEOMETRY__*/',(p/'asset-geometry015c2.json').read_text())
changes=[('function landscape(zone,t){',code+'\nfunction landscape(zone,t){'),(" else if(kind==='rock')mesh(A006['cliff-corner-rock'],x,0,z,w*5,h,d*5,'#8e9e91');", " else if((zone==='forest'||zone==='beach')&&kind==='palm'){shadowAt013(x,z,.8,.6,zone);let H=h+.55,r=meshData015C2.palm.ratio;place015C2('palm',x,0,z,H*r[0],H,H*r[1],x*.29+z*.13);}\n else if(zone==='forest'&&kind==='tropical'){shadowAt013(x,z,.8,.6,zone);let H=h+.65,r=meshData015C2.tree.ratio;place015C2('tree',x,0,z,H*r[0],H,H*r[1],x*.29+z*.13);}\n else if(kind==='rock')mesh(A006['cliff-corner-rock'],x,0,z,w*5,h,d*5,'#8e9e91');"),('terrain014B(zone);if(S.x<27','assetDraws015C2={};terrain014B(zone);if(S.x<27'),('for(let e of entries.filter(e=>e.zone===zone&&Math.hypot(e.x-S.x,e.z-S.z)<18))creature(e,t);','decor015C2(zone);for(let e of entries.filter(e=>e.zone===zone&&Math.hypot(e.x-S.x,e.z-S.z)<18))creature(e,t);')]
for a,b in changes:
 assert s.count(a)==1,a
 s=s.replace(a,b)
(p/'index.html').write_text(s)
(p.parent/'ios/DokuDoc/Web/index.html').write_text(s)
