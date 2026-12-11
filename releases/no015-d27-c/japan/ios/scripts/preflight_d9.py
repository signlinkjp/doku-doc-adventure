"""Offline preflight for the existing iOS project. Does not sign, build or contact Apple."""
from pathlib import Path
import argparse, hashlib, json, plistlib, re, sys
root=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser();p.add_argument('--marketing-version',default='');p.add_argument('--build-number',default='');p.add_argument('--signing',choices=['none','manual','automatic'],default='none');p.add_argument('--upload',choices=['yes','no'],default='no');p.add_argument('--github-env',type=Path);a=p.parse_args()
project=(root/'ios/DokuDoc.xcodeproj/project.pbxproj').read_text()
def setting(k):
 vals=set(re.findall(r'\b'+k+r'\s*=\s*([^;]+);',project));assert len(vals)==1,(k,vals);return next(iter(vals)).strip('"')
bid,team,defaultv,defaultb=[setting(k) for k in ['PRODUCT_BUNDLE_IDENTIFIER','DEVELOPMENT_TEAM','MARKETING_VERSION','CURRENT_PROJECT_VERSION']]
assert bid=='jp.signlink.DokuDocAdventure' and team=='TGBNH8WJV6'
plist=plistlib.loads((root/'ios/DokuDoc/Info.plist').read_bytes())
assert plist['CFBundleIdentifier']=='$(PRODUCT_BUNDLE_IDENTIFIER)' and plist['CFBundleShortVersionString']=='$(MARKETING_VERSION)' and plist['CFBundleVersion']=='$(CURRENT_PROJECT_VERSION)' and plist['ITSAppUsesNonExemptEncryption'] is False
assert (root/'ios/DokuDoc/PrivacyInfo.xcprivacy').is_file()
web=(root/'web/index.html').read_bytes();native=root/'ios/DokuDoc/Web'
webdir=root/'web';wn=sorted(str(p.relative_to(webdir)) for p in webdir.rglob('*') if p.is_file());nn=sorted(str(p.relative_to(native)) for p in native.rglob('*') if p.is_file())
assert wn==nn,'web and iOS Web file set differ'
for rel in wn: assert (webdir/rel).read_bytes()==(native/rel).read_bytes(),'iOS Web differs: '+rel
if a.upload=='yes' and (a.signing=='none' or not a.marketing_version or not a.build_number):sys.exit('Upload requires explicit marketing/build values verified in App Store Connect, and signed archive.')
version=a.marketing_version or defaultv;build=a.build_number or defaultb
assert re.fullmatch(r'\d+\.\d+\.\d+',version),'marketing version must be X.Y.Z';assert re.fullmatch(r'[1-9]\d*',build),'build must be positive integer'
appjs=(root/'web/app/main.js').read_bytes()+(root/'web/app/render.js').read_bytes()+(root/'web/data/curriculum.js').read_bytes()
assert b"const releaseD18='japan'" in appjs and b'const worldLessons=[]' in appjs and b'const asiaStationsD18=[]' in appjs
assert b'DokuDocJapan/save-v1.json' in (root/'ios/DokuDoc/AppDelegate.swift').read_bytes()
assert b'\"edition\"' in (root/'ios/DokuDoc/SaveStore.swift').read_bytes()
assert b'fieldQualityD21' in appjs and b'terrainTex21' in appjs and b'window.d26Data' in appjs and b'FIELD_D26' in appjs
if a.upload=='yes':sys.exit('D21 internal handoff hold: review medical content, real device, ASC identifiers and workflow before enabling upload.')
report={'edition':'japan','bundleId':bid,'team':team,'projectVersion':defaultv,'projectBuild':defaultb,'archiveVersion':version,'archiveBuild':build,'htmlBytes':len(web),'sha256':hashlib.sha256(web).hexdigest(),'signing':a.signing,'upload':a.upload,'nativeBuildVerified':False,'appStoreConnectVerified':False}
print(json.dumps(report,indent=2))
if a.github_env:
 with a.github_env.open('a') as f:f.write(f'MARKETING_VERSION={version}\nBUILD_NUMBER={build}\n')
