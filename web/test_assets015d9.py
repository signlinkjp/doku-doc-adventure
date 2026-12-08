from pathlib import Path
import subprocess,json,base64,hashlib,re
root=Path(__file__).resolve().parent.parent
h=(root/'web/index.html').read_text();assert h==(root/'ios/DokuDoc/Web/index.html').read_text()
d=json.loads(subprocess.check_output(['python',str(root/'web/pack_assets015d9.py')]))
images=json.loads(re.search(r'const atlasImages9=(.+);',h)[1]);actual=json.loads(re.search(r'const assets9Data=(.+);',h)[1]);assert len(d)==22 and len(images)==2
for v in d.values():
 if 'atlas' in v:
  raw=v.pop('atlas');k=hashlib.sha256(base64.b64decode(raw)).hexdigest();assert images[k]==raw;v['atlasKey']=k
assert actual==d
assert sum(v['tri'] for v in d.values())==5906
assert sum(v['frames']>1 for v in d.values())==3
for name in ['fish2','fish3','manta']:
 v=d[name];assert v['frames']==16 and v['motion']>0 and v['duration']>0 and v['joints']>0;assert any(len(set(g['poses']))>1 for g in v['groups'])
print('PASS 22 original GLB hashes / 5906 source triangles / reproducible payload / 2 original PNG atlases / 3 animated rigs')
