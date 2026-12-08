from pathlib import Path
import hashlib,json,struct
import numpy as np
import trimesh
root=Path(__file__).parent
meta=json.loads((root/'ASSET-PROVENANCE.json').read_text())
result=[]
(root/'prepared').mkdir(exist_ok=True)
for row in meta:
 p=root/'quarantine'/row['file']; b=p.read_bytes(); sha=hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
 assert sha==row['git_blob_sha'],p
 magic,v,n=struct.unpack_from('<4sII',b); assert (magic,v,n)==(b'glTF',2,len(b))
 size,kind=struct.unpack_from('<I4s',b,12); assert kind==b'JSON'; d=json.loads(b[20:20+size]); assert d['asset']['version']=='2.0'
 assert not any('uri' in x and not x['uri'].startswith('data:') for x in d.get('buffers',[])+d.get('images',[]))
 scene=trimesh.load(p,force='scene',process=False)
 meshes=list(scene.geometry.values()); assert meshes
 for m in meshes:
  assert len(m.faces)>0 and np.isfinite(m.vertices).all() and np.isfinite(m.area_faces).all()
  assert (m.faces>=0).all() and (m.faces<len(m.vertices)).all()
 assert np.isfinite(scene.bounds).all()
 original_triangles=sum(len(m.faces) for m in meshes)
 degenerate=sum(int((m.area_faces<=1e-12).sum()) for m in meshes)
 dest=root/'prepared'/p.name
 if degenerate:
  for m in meshes: m.update_faces(m.area_faces>1e-12); m.remove_unreferenced_vertices()
  scene.export(dest)
 else: dest.write_bytes(b)
 verified=trimesh.load(dest,force='scene',process=False)
 assert all((m.area_faces>1e-12).all() and np.isfinite(m.vertices).all() for m in verified.geometry.values())
 assert sum(len(m.faces) for m in verified.geometry.values())==original_triangles-degenerate
 assert np.allclose(scene.bounds,verified.bounds)
 result.append({**row,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'mesh_count':len(meshes),'vertices':sum(len(m.vertices) for m in meshes),'triangles':sum(len(m.faces) for m in meshes),'bounds':scene.bounds.tolist(),'materials':len(d.get('materials',[])),'images':len(d.get('images',[])),'animations':len(d.get('animations',[])),'original_triangles':original_triangles,'removed_degenerate_faces':degenerate,'prepared_sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'prepared_bytes':dest.stat().st_size,'result':'PASS_STATIC_GEOMETRY_AFTER_CLEANUP' if degenerate else 'PASS_STATIC_GEOMETRY','integration':'NOT_IN_GAME'})
(root/'ASSET-QA.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
for x in result: print(x['file'],x['bytes'],x['vertices'],x['triangles'],x['result'])
