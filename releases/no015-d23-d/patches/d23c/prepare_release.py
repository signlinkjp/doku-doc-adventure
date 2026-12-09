from pathlib import Path
import hashlib, json, shutil, sys
from apply_d23c import apply
H=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
src,dst=map(Path,sys.argv[1:]);src=src.resolve();dst=dst.resolve();assert not dst.exists() and not dst.is_relative_to(src)
m=json.loads((src/'MANIFEST.json').read_text());assert all((src/k).is_file() and H(src/k)==v for k,v in m.items()),'D23-B manifest mismatch'
expected={'japan/web/index.html':('fcd6da380d79414eb72aa01f1f56818669a8922e3ddc4d4b8af63cbdc358cd43','64c376ee920395a999dc389ec020a84ee82a68a5ba52110eb5c559e732bdba05'),'japan/ios/DokuDoc/Web/index.html':('fcd6da380d79414eb72aa01f1f56818669a8922e3ddc4d4b8af63cbdc358cd43','64c376ee920395a999dc389ec020a84ee82a68a5ba52110eb5c559e732bdba05'),'development/web/index.html':('c51ded370f99db2c4e9e24c4ebc3a093df7484323939b8278884dd337f9999d1','d438f39194fbe72d089bdaeda0f00dd318698ef464708eb1942cc40d9c077c01')}
code=Path(__file__).with_name('scenery.js').read_text();shutil.copytree(src,dst)
for name,(old,new) in expected.items():
 p=dst/name;assert H(p)==old;p.write_text(apply(p.read_text(),code));assert H(p)==new
patch=dst/'patches/d23c';patch.mkdir();[shutil.copy2(Path(__file__).with_name(f),patch/f) for f in ['scenery.js','apply_d23c.py','prepare_release.py']]
(dst/'README-D23C.md').write_text('D23-C incremental runtime/native source. Prior README/QA describe D23-B. Run Japan offline preflight and use macOS Xcode for unsigned archive only. Do not upload to Apple. Medical review, device QA and ASC verification remain pending.\n')
m={str(p.relative_to(dst)):H(p) for p in dst.rglob('*') if p.is_file() and p!=dst/'MANIFEST.json'};(dst/'MANIFEST.json').write_text(json.dumps(m,indent=2)+'\n');print(len(m),'files verified; D23-C ready for staging')
