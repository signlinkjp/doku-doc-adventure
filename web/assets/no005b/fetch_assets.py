"""Run in an internet-enabled environment. Downloads to quarantine, never imports into game."""
import argparse, hashlib, json, pathlib, urllib.request, zipfile, struct
p=pathlib.Path(__file__).parent
ap=argparse.ArgumentParser(); ap.add_argument('--fetch',action='store_true');ap.add_argument('--id',action='append');args=ap.parse_args()
rows=json.loads((p/'ASSET-CATALOG.json').read_text()); out=p/'quarantine';out.mkdir(exist_ok=True)
report=[]
for r in rows:
 if args.id and r['id'] not in args.id:continue
 if not r['download_url']:continue
 result={'id':r['id'],'url':r['download_url'],'status':'DRY_RUN'}
 if args.fetch:
  tmp=out/(r['id']+'.part')
  try:
   h=hashlib.sha256();n=0
   with urllib.request.urlopen(urllib.request.Request(r['download_url'],headers={'User-Agent':'DokuDocAssetReview/1.0'}),timeout=35) as response, tmp.open('wb') as f:
    while chunk:=response.read(1024*1024):
     n+=len(chunk)
     if n>300*1024*1024:raise ValueError('300 MiB limit')
     h.update(chunk);f.write(chunk)
   digest=h.hexdigest();result.update(bytes=n,sha256=digest)
   if r['sha256'] and digest!=r['sha256']:raise ValueError('hash mismatch')
   if zipfile.is_zipfile(tmp):
    with zipfile.ZipFile(tmp) as z:
     if sum(i.file_size for i in z.infolist())>2*1024**3:raise ValueError('expanded size limit')
     if z.testzip():raise ValueError('ZIP CRC failed')
     result['license_files']=[i.filename for i in z.infolist() if 'license' in i.filename.lower() or 'licence' in i.filename.lower()]
    ext='.zip'
   else:
    with tmp.open('rb') as f:magic,version,length=struct.unpack('<4sII',f.read(12))
    if magic!=b'glTF' or version!=2 or length!=n:raise ValueError('not a valid GLB header or ZIP')
    ext='.glb'
   dest=out/(r['id']+ext);tmp.replace(dest);result.update(status='DOWNLOADED_QUARANTINE',file=dest.name)
  except Exception as e:
   tmp.unlink(missing_ok=True);result.update(status='FAILED',error=str(e))
 report.append(result)
 print(result['id'],result['status'])
(p/('FETCH-RESULT.json' if args.fetch else 'DRY-RUN.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2))
