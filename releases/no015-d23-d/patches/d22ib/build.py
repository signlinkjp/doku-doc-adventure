from pathlib import Path
import numpy as np,zipfile,json,io,base64,hashlib
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from PIL import Image
P=Path('/mnt/data');W=P/'d22ib_work';path=P/'island_tree_02_1k.gltf.zip';z=zipfile.ZipFile(path);assert z.testzip() is None;d=json.loads(z.read('island_tree_02_1k.gltf'));raw=z.read(d['buffers'][0]['uri']);assert len(raw)==d['buffers'][0]['byteLength'];B=lambda x:base64.b64encode(x).decode();rng=np.random.default_rng(221)
def acc(i):
 a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];typ={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];n={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']];size=np.dtype(typ).itemsize;off=v.get('byteOffset',0)+a.get('byteOffset',0);return np.ndarray((a['count'],n),dtype=typ,buffer=raw,offset=off,strides=(v.get('byteStride',size*n),size)).copy()
def compact(p,n,u,f):
 used,inv=np.unique(f,return_inverse=True);return p[used],n[used],u[used],inv.reshape(-1,3)
def cluster(p,n,u,f,grid):
 key=np.column_stack((np.floor((p-p.min(0))*grid),np.floor(u*grid),np.floor((n+1)*2))).astype(int);_,inv=np.unique(key,axis=0,return_inverse=True);cnt=np.bincount(inv); avg=lambda a:np.stack([np.bincount(inv,weights=a[:,j])/cnt for j in range(a.shape[1])],1);ff=inv[f];ok=(ff[:,0]!=ff[:,1])&(ff[:,1]!=ff[:,2])&(ff[:,0]!=ff[:,2]);ff=ff[ok];_,ii=np.unique(np.sort(ff,axis=1),axis=0,return_index=True);return compact(avg(p),avg(n),avg(u),ff[np.sort(ii)])
def pack(p,n,u,f):
 n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-10);q=np.rint(p*32760);tri=q[f];valid=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)>0;f=f[valid];p,n,u,f=compact(p,n,u,f);assert len(p)<65536 and np.isfinite(p).all() and abs(p).max()<1 and u.min()>=0 and u.max()<=1
 e1=p[f[:,1]]-p[f[:,0]];e2=p[f[:,2]]-p[f[:,0]];du=u[f[:,1]]-u[f[:,0]];dv=u[f[:,2]]-u[f[:,0]];det=du[:,0]*dv[:,1]-du[:,1]*dv[:,0];rec=np.divide(1,det,out=np.zeros_like(det),where=abs(det)>1e-10);t=(e1*dv[:,1,None]-e2*du[:,1,None])*rec[:,None];b=(e2*du[:,0,None]-e1*dv[:,0,None])*rec[:,None];tt=np.zeros_like(p);bb=np.zeros_like(p)
 for j in range(3):np.add.at(tt,f[:,j],t);np.add.at(bb,f[:,j],b)
 tt-=n*np.sum(n*tt,axis=1)[:,None];bad=np.linalg.norm(tt,axis=1)<1e-9;axis=np.where((abs(n[:,1])<.9)[:,None],[0,1,0],[1,0,0]);tt[bad]=np.cross(axis[bad],n[bad]);tt/=np.maximum(np.linalg.norm(tt,axis=1)[:,None],1e-10);sg=np.where(np.sum(np.cross(n,tt)*bb,axis=1)<0,-1,1)
 dt=np.dtype([('p','<i2',(3,)),('n','i1',(3,)),('t','i1',(4,)),('uv','<u2',(2,))]);v=np.zeros(len(p),dt);v['p']=np.rint(p*32760).astype('<i2');v['n']=np.rint(n*127).astype('i1');v['t']=np.rint(np.column_stack((tt,sg))*127).astype('i1');v['uv']=np.rint(u*65535).astype('<u2');return {'v':B(v.tobytes()),'i':B(f.astype('<u2').tobytes()),'vertices':len(p),'tri':len(f)}
res={};audit=[]
for q in d['meshes'][0]['primitives']:
 m=q['material'];a=q['attributes'];p=acc(a['POSITION']).astype(float);n=acc(a['NORMAL']).astype(float);u=acc(a['TEXCOORD_0']).astype(float);f=acc(q['indices']).reshape(-1,3).astype(int);orig=len(f);p=(p-np.array([0,-.0170117188,0]))/3.407; p[:,1]*=.995 # pack range below 1
 if m==0:
  for grid in [60,42,30,22,16,12]:
   pp,nn,uu,ff=cluster(p,n,u,f,grid)
   if len(ff)<=8500:break
  p,n,u,f=pp,nn,uu,ff
 else:
  _,labels=connected_components(coo_matrix((np.ones(len(f)*2,dtype=np.int8),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(p),len(p))).tocsr(),directed=False); counts=np.bincount(labels[f[:,0]]);order=np.argsort(labels,kind='stable');starts=np.r_[0,np.cumsum(np.bincount(labels))]
  if m==1:
   # preserve complete silhouette of selected leaves with a UV-extrema diamond and center; enlarge modestly to restore canopy coverage.
   ids=rng.choice(np.flatnonzero(counts==24),6500,replace=False); ps=[];ns=[];us=[];fs=[]
   for k in ids:
    ind=order[starts[k]:starts[k+1]];uv=u[ind];mid=uv.mean(0);norm=(uv-mid)/np.maximum(np.ptp(uv,axis=0),1e-9);sel=ind[np.argmax(norm@np.array([[1,0,-1,0],[0,1,0,-1]]),axis=0)];
    if len(set(sel))!=4:continue
    center=p[ind].mean(0);pts=center+(p[sel]-center)*1.65;pts[:,1]=np.minimum(pts[:,1],.9995);base=len(ps)*5;ps.append(np.vstack((pts,center)));ns.append(np.vstack((n[sel],n[ind].mean(0))));us.append(np.vstack((u[sel],mid)));fs.extend([[base+j,base+(j+1)%4,base+4] for j in range(4)])
   p,n,u,f=np.concatenate(ps),np.concatenate(ns),np.concatenate(us),np.array(fs)
   # winding consistent with normals
   cr=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);rev=(cr*n[f].mean(1)).sum(1)<0;f[rev]=f[rev][:,[0,2,1]]
  else:
   # preserve the largest branches plus spatially distributed smaller branch components.
   maxp=np.full((len(counts),3),-np.inf);minp=np.full_like(maxp,np.inf);np.maximum.at(maxp,labels,p);np.minimum.at(minp,labels,p);size=np.linalg.norm(maxp-minp,axis=1);rank=np.argsort(size)[::-1];sel=rank[:130];mask=np.isin(labels[f[:,0]],sel);p,n,u,f=compact(p,n,u,f[mask]);
   if len(f)>8500:p,n,u,f=cluster(p,n,u,f,50)
 g=pack(p,n,u,f);material=d['materials'][m];pbr=material['pbrMetallicRoughness'];maps=[]
 for idx in [pbr['baseColorTexture']['index'],material['normalTexture']['index'],pbr['metallicRoughnessTexture']['index']]:
  im=Image.open(io.BytesIO(z.read(d['images'][d['textures'][idx]['source']]['uri']))).convert('RGB');assert im.size==(1024,1024);b=io.BytesIO();im.save(b,'WEBP',quality=86,method=3);maps.append(B(b.getvalue()))
 if m==2:g['uvScale']=[15,3.4];g['uvOffset']=[0,-2.4]
 name=['bark','leaves','branches'][m];res[name]={'groups':[g],'maps':maps,'mime':'image/webp','rough':1,'metal':0,'occlusion_declared':False,'repeat':m==2};audit.append({'part':name,'original_triangles':orig,'game_triangles':g['tri'],'vertices':g['vertices']});print(audit[-1],flush=True)
(W/'tree-data.js').write_text('const islandTreeIB='+json.dumps(res,separators=(',',':'))+';\n');(W/'audit.json').write_text(json.dumps({'source':'https://polyhaven.com/a/island_tree_02','sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'alpha':'Original leaf BLEND material uses RGB JPEG without alpha. Explicit leaf geometry; preview opaque.','parts':audit},indent=2));
