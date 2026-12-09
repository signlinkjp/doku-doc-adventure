from pathlib import Path
import re,json,base64,numpy as np,subprocess
P=Path('/mnt/data');W=P/'d22ic_work'
for edition in ['Japan','game']:
 s=(P/f'DOKU-DOC-D22IB-{edition}.html').read_text()
 for key in ['islandTreeI','islandTreeIB']:
  m=re.search('const '+key+r'=(\{.*?\});',s);d=json.loads(m[1]);g=d['leaves']['groups'][0];v=np.frombuffer(base64.b64decode(g['v']),dtype=np.dtype([('p','<i2',(3,)),('rest','u1',(11,))])).copy();f=np.frombuffer(base64.b64decode(g['i']),dtype='<u2').reshape(-1,3)
  assert len(v)%5==0 and np.all(f//5==f[:,0:1]//5)
  p=v['p'].reshape(-1,5,3).astype(float);center=p[:,4:5,:].copy();p=np.rint(center+(p-center)*1.24);assert np.abs(p).max()<=32760;v['p']=p.reshape(-1,3).astype('<i2');q=v['p'][f].astype(float);assert np.all(np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)>0);g['v']=base64.b64encode(v.tobytes()).decode();s=s[:m.start(1)]+json.dumps(d,separators=(',',':'))+s[m.end(1):]
  print(edition,key,len(v)//5,'leaves,',g['tri'],'triangles',flush=True)
 def rep(a,b):
  global s
  assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
 rep('float nl=max(dot(n,l),0.),nv=', 'bool leafIC=scan4>1.5&&surfaceD>1.5&&surfaceD<2.5;if(leafIC&&dot(n,v)<0.)n=-n;float nl=max(dot(n,l),0.),nv=')
 rep('if(surfaceD>1.5&&surfaceD<2.5&&scan4<.5)', 'if(leafIC){float transIC=abs(dot(n,l));lit=max(lit,base*vec3(.48,.58,.40))+base*vec3(.17,.27,.08)*transIC*(.55+.45*shade4);}if(surfaceD>1.5&&surfaceD<2.5&&scan4<.5)')
 rep('for(const k of names){const s=scans015D4[k],g=s.groups[0];','for(const k of names){gl.uniform1f(loc.surfaceD,k.endsWith("-leaves")?2:0);const s=scans015D4[k],g=s.groups[0];')
 a=s.index('function drawIslandTreeI(');b=s.index('window.islandStatusI',a);piece=s[a:b];assert piece.count('}finally{gl.uniform1f(loc.scan4,0);')==1;piece=piece.replace('}finally{gl.uniform1f(loc.scan4,0);','}finally{gl.uniform1f(loc.surfaceD,0);gl.uniform1f(loc.scan4,0);');s=s[:a]+piece+s[b:]
 p=P/f'DOKU-DOC-D22IC-{edition}.html';p.write_text(s)
 for i,a in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)):
  j=W/f'{edition}-{i}.js';j.write_text(a);subprocess.run(['node','--check',str(j)],check=True)
