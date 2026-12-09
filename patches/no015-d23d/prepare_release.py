import hashlib,json,pathlib,shutil,sys
from apply_d23d import apply
from build_japan import JAPAN_SHA,DEV_SHA,verify
H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
src,dst=map(lambda x:pathlib.Path(x).resolve(),sys.argv[1:]);assert not dst.exists() and not dst.is_relative_to(src)
m=json.loads((src/'MANIFEST.json').read_text());assert set(m)=={str(p.relative_to(src)) for p in src.rglob('*') if p.is_file() and p!=src/'MANIFEST.json'};assert all(H(src/k)==v for k,v in m.items())
shutil.copytree(src,dst);code=pathlib.Path(__file__).with_name('quality.js').read_text()
for name,h in [('japan/web/index.html',JAPAN_SHA),('japan/ios/DokuDoc/Web/index.html',JAPAN_SHA),('development/web/index.html',DEV_SHA)]:
 p=dst/name;p.write_text(apply(p.read_text(),code));assert H(p)==h
q=dst/'patches/d23d';q.mkdir();[shutil.copy2(pathlib.Path(__file__).with_name(f),q/f) for f in ['quality.js','apply_d23d.py','prepare_release.py','build_japan.py','test_quality.js']]
(dst/'README-D23D.md').write_text('D23-D. Verify with build_japan.py; unsigned archive only on macOS. No TestFlight upload. Prior QA files refer to prior versions.\n')
(dst/'MANIFEST.json').write_text(json.dumps({str(p.relative_to(dst)):H(p) for p in dst.rglob('*') if p.is_file() and p!=dst/'MANIFEST.json'},indent=2)+'\n');verify(dst)
