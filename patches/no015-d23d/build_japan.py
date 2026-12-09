#!/usr/bin/env python3
"""D23-D Japan only. Default: verify. --archive: unsigned local macOS archive; never uploads."""
import argparse, hashlib, json, pathlib, platform, shutil, subprocess, sys
JAPAN_SHA='313c3967deb853e2fbc69462c8fa03921a876532fb2f7a411f676144b1eca2a8'
DEV_SHA='8c500aae73f59fa5b9fe3e3073e3abc9a590344d459b652e4644630fb57e3315'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def verify(root):
 m=json.loads((root/'MANIFEST.json').read_text());actual={str(p.relative_to(root)) for p in root.rglob('*') if p.is_file() and p!=root/'MANIFEST.json'}
 if actual!=set(m):raise ValueError('manifest file set mismatch')
 for k,v in m.items():
  p=root/k
  if not p.resolve().is_relative_to(root) or p.is_symlink() or sha(p)!=v:raise ValueError('manifest mismatch: '+k)
 for k,h in [('japan/web/index.html',JAPAN_SHA),('japan/ios/DokuDoc/Web/index.html',JAPAN_SHA),('development/web/index.html',DEV_SHA)]:
  if sha(root/k)!=h:raise ValueError('wrong release or edition: '+k)
 r=subprocess.run([sys.executable,str(root/'japan/ios/scripts/preflight_d9.py'),'--signing','none','--upload','no'],check=True,capture_output=True,text=True)
 report=json.loads(r.stdout)
 if report['edition']!='japan' or report['sha256']!=JAPAN_SHA or report['bundleId']!='jp.signlink.DokuDocAdventure':raise ValueError('native preflight mismatch')
 print(json.dumps({'manifestFiles':len(m),'preflight':report},indent=2));return report
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('release',type=pathlib.Path);p.add_argument('--archive',type=pathlib.Path,help='new .xcarchive path outside release, unsigned only');a=p.parse_args();root=a.release.resolve();verify(root)
 if a.archive:
  dest=a.archive.resolve()
  if platform.system()!='Darwin' or not shutil.which('xcodebuild'):sys.exit('BLOCKED: macOS with Xcode required')
  if dest.suffix!='.xcarchive' or dest.exists() or dest.is_relative_to(root):sys.exit('Select a new .xcarchive path outside release')
  subprocess.run(['xcodebuild','-project',str(root/'japan/ios/DokuDoc.xcodeproj'),'-scheme','DokuDoc','-configuration','Release','-destination','generic/platform=iOS','-archivePath',str(dest),'CODE_SIGNING_ALLOWED=NO','CODE_SIGNING_REQUIRED=NO','archive'],check=True)
  print('Unsigned archive created. Not installable or submitted to TestFlight.')
 else:print('Verification only. No signing, archive or Apple upload.')
