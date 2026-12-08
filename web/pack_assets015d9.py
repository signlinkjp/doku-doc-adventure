from pathlib import Path
import json,struct,base64,subprocess,io,sys
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parent.parent
data=json.loads(subprocess.check_output(['node',str(root/'web/convert_assets015d9.cjs')]))
for name,d in data.items():
 b=(root/d['source']).read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);binary=b[n+28:];
 if not any('baseColorTexture' in m.get('pbrMetallicRoughness',{}) for m in j['materials']):continue
 def view(i):
  v=j['bufferViews'][i];o=v.get('byteOffset',0);return binary[o:o+v['byteLength']]
 prim=[p for node in j['nodes'] if 'mesh' in node for p in j['meshes'][node['mesh']]['primitives']];assert len(prim)==len(d['groups']);assert len(prim)==1
 p,g=prim[0],d['groups'][0];m=j['materials'][p['material']]['pbrMetallicRoughness'];tex=j['textures'][m['baseColorTexture']['index']];im=j['images'][tex['source']];assert im['mimeType']=='image/png';raw=view(im['bufferView']);pic=Image.open(io.BytesIO(raw));pic.verify();a=j['accessors'][p['attributes']['TEXCOORD_0']];v=j['bufferViews'][a['bufferView']];assert a['componentType']==5126 and a['type']=='VEC2';uv=np.ndarray((a['count'],2),dtype='<f4',buffer=view(a['bufferView']),offset=a.get('byteOffset',0),strides=(v.get('byteStride',8),4));assert np.isfinite(uv).all();assert len(base64.b64decode(g['poses'][0]))//6==len(uv);g['uv']=base64.b64encode(uv.astype('<f4').tobytes()).decode();d['atlas']=base64.b64encode(raw).decode();d['atlasSize']=list(Image.open(io.BytesIO(raw)).size)
print(json.dumps(data,separators=(',',':')))
