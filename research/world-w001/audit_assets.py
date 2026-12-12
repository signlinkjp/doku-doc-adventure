import json,zipfile,struct,hashlib,pathlib
p=pathlib.Path(__file__).parent
z=zipfile.ZipFile('/mnt/data/DOKU-DOC-cc0-assets.zip')
assert z.testzip() is None
rows=[]
for n in z.namelist():
 if not n.endswith('.glb'): continue
 b=z.read(n); magic,v,total=struct.unpack_from('<4sII',b); assert magic==b'glTF' and v==2 and total==len(b)
 size,kind=struct.unpack_from('<II',b,12);assert kind==0x4e4f534a
 j=json.loads(b[20:20+size]); tris=0
 for m in j.get('meshes',[]):
  for prim in m['primitives']:
   if prim.get('mode',4)==4: tris+=j['accessors'][prim.get('indices',prim['attributes']['POSITION'])]['count']//3
 rows.append(dict(path=n,sha256=hashlib.sha256(b).hexdigest(),bytes=len(b),triangles=tris,animations=len(j.get('animations',[])),skins=len(j.get('skins',[])),provenance='受領済みCC0パック・原本ライセンス資料参照',scope='背景・一般形態のみ。種同定には使用しない'))
assert len(rows)==62
(p/'existing-cc0-glb-inventory.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
a=json.loads((p/'asset-candidates.json').read_text())
for x in a:x.update(acquisition='未取得',publish_allowed=False,bytes=None,sha256=None)
(p/'asset-candidates.json').write_text(json.dumps(a,ensure_ascii=False,indent=2))
print('GLB headers/JSON verified:',len(rows),'unique hashes:',len({r['sha256'] for r in rows}),'animation models:',sum(bool(r['animations']) for r in rows),'asset candidates:',len(a))
