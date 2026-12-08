"""Internet-enabled environment only. Verify exact Git blob before staging. No game import."""
import argparse,csv,hashlib,json,struct,urllib.request
from pathlib import Path
p=Path(__file__).parent
ap=argparse.ArgumentParser();ap.add_argument('--fetch',action='store_true');a=ap.parse_args()
rows=list(csv.DictReader((p/'MIRROR-QUEUE.tsv').open(),delimiter='\t'));results=[]
for r in rows:
 out={**r,'status':'DRY_RUN'}
 if a.fetch:
  try:
   with urllib.request.urlopen('https://raw.githubusercontent.com/Hidencod/tge-assets/main/'+r['path'],timeout=20) as f: data=f.read(int(r['bytes'])+1)
   assert len(data)==int(r['bytes'])
   assert hashlib.sha1(f'blob {len(data)}\0'.encode()+data).hexdigest()==r['git_blob_sha']
   assert struct.unpack_from('<4sII',data)==(b'glTF',2,len(data))
   dest=p/'mirror-quarantine'/r['path'];dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
   out.update(status='DOWNLOADED_QUARANTINE',sha256=hashlib.sha256(data).hexdigest())
  except Exception as e:out.update(status='FAILED',error=str(e))
 results.append(out)
(p/('MIRROR-FETCH.json' if a.fetch else 'MIRROR-DRY-RUN.json')).write_text(json.dumps(results,indent=2));print(len(results),'entries',sum(x['status']=='DOWNLOADED_QUARANTINE' for x in results),'downloaded')
