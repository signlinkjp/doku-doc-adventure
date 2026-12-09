from pathlib import Path
import re,subprocess
P=Path('/mnt/data');W=P/'d22ib_work';data=(W/'tree-data.js').read_text()
for e in ['Japan','game']:
 s=(P/f'DOKU-DOC-D22IA-{e}.html').read_text()
 def rep(a,b):
  global s
  assert s.count(a)==1,(e,a,s.count(a));s=s.replace(a,b,1)
 rep('let islandDrawI=0;',data+'\nlet islandDrawI=0,islandVariantIB=null;')
 rep("const names=Object.keys(islandTreeI).map(k=>'island-i-'+k);", "const variant=(Math.abs(Math.floor(x*31+z*17))%2===0)?'02':'01';const tree=variant==='02'?islandTreeIB:islandTreeI;const prefix='island-i-'+variant+'-';const names=Object.keys(tree).map(k=>prefix+k);")
 rep("Object.entries(islandTreeI)){const key='island-i-'+k;", "Object.entries(tree)){const key=prefix+k;")
 rep('islandDrawI++;return true;', 'islandDrawI++;islandVariantIB=variant;return true;')
 rep('window.islandStatusI=()=>({draws:islandDrawI,parts:Object.fromEntries(Object.entries(islandTreeI).map(([k,d])=>[k,{tri:d.groups[0].tri,ready:!!scans015D4[\'island-i-\'+k]?.ready,error:scans015D4[\'island-i-\'+k]?.error||null}]))});', "window.islandStatusI=()=>({draws:islandDrawI,variant:islandVariantIB,parts:Object.fromEntries(Object.entries(islandVariantIB==='02'?islandTreeIB:islandTreeI).map(([k,d])=>[k,{tri:d.groups[0].tri,ready:!!scans015D4['island-i-'+(islandVariantIB||'01')+'-'+k]?.ready,error:scans015D4['island-i-'+(islandVariantIB||'01')+'-'+k]?.error||null}]))});")
 rep('islandDrawI=0;natureBudgetG=0;', 'islandDrawI=0;islandVariantIB=null;natureBudgetG=0;')
 p=P/f'DOKU-DOC-D22IB-{e}.html';p.write_text(s)
 for k,a in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)):
  j=W/f'{e}-{k}.js';j.write_text(a);subprocess.run(['node','--check',str(j)],check=True)
 print(e,'syntax OK',p.stat().st_size)
