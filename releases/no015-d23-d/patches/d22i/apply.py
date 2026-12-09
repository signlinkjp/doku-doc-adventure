from pathlib import Path
import re,subprocess
P=Path('/mnt/data');W=P/'d22i_work';js=(W/'tree-data.js').read_text()+(W/'tree.js').read_text()
for e in ['Japan','game']:
 s=(P/f'DOKU-DOC-D22H-{e}.html').read_text()
 def rep(a,b):
  global s
  assert s.count(a)==1,(e,a,s.count(a));s=s.replace(a,b,1)
 rep('const natureZonesG=new Set(',js+'\nconst natureZonesG=new Set(')
 i=s.index('function initScans015D4(');j=s.index('function drawScan015D4(',i);prefix=s[:i];suffix=s[j:];s=s[i:j]
 rep('f[k+6]=v.getUint16(o+13,true)/65535;f[k+7]=v.getUint16(o+15,true)/65535;', 'f[k+6]=v.getUint16(o+13,true)/65535*(g.uvScale?.[0]??1)+(g.uvOffset?.[0]??0);f[k+7]=v.getUint16(o+15,true)/65535*(g.uvScale?.[1]??1)+(g.uvOffset?.[1]??0);')
 s=prefix+s+suffix
 # only alter scan loader, not other textures
 i=s.index('function initScans015D4(');j=s.index('function drawScan015D4(',i);part=s[i:j];old='gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);';assert part.count(old)==1;part=part.replace(old,'gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,d.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,d.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);if(name.startsWith("island-i-")){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);');s=s[:i]+part+s[j:]
 rep('forestCount7=0;fernCountE=0;treeCountsE=[0,0,0];natureBudgetG=0;', 'forestCount7=0;fernCountE=0;treeCountsE=[0,0,0];islandDrawI=0;natureBudgetG=0;')
 rep("if(gl&&S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<9&&forestCount7<", "if(kind!=='pine'&&drawIslandTreeI(x,z,H,x*.29+z*.13)){}else if(gl&&S.quality!=='low'&&Math.hypot(x-S.x,z-S.z)<9&&forestCount7<")
 p=P/f'DOKU-DOC-D22IA-{e}.html';p.write_text(s)
 for k,a in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)):
  j=W/f'{e}-{k}.js';j.write_text(a);subprocess.run(['node','--check',str(j)],check=True)
 print(e,'syntax OK',p.stat().st_size,flush=True)
