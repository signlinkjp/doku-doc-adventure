#!/usr/bin/env python3
"""Stage verified D23-B payload in the dedicated GitHub branch. No commit/push."""
import argparse, hashlib, json, pathlib, subprocess, shutil
p=argparse.ArgumentParser();p.add_argument('payload',type=pathlib.Path);p.add_argument('repo',type=pathlib.Path);p.add_argument('--apply',action='store_true');a=p.parse_args()
root=a.payload.resolve(); repo=a.repo.resolve(); target=repo/'releases/no015-d23-b'
def git(*args):return subprocess.check_output(['git','-C',str(repo),*args],text=True).strip()
assert git('rev-parse','--show-toplevel')==str(repo),'select checkout root'
assert git('branch','--show-current')=='develop/no015-d23-staging','wrong branch'
assert git('remote','get-url','origin') in ('https://github.com/signlinkjp/doku-doc-adventure.git','https://github.com/signlinkjp/doku-doc-adventure','git@github.com:signlinkjp/doku-doc-adventure.git'),'wrong origin'
assert not git('status','--porcelain'),'checkout must be clean'
assert not target.exists(),'target already exists; reconcile manually'
m=json.loads((root/'MANIFEST.json').read_text()); actual={str(f.relative_to(root)) for f in root.rglob('*') if f.is_file() and f.name!='MANIFEST.json'}; assert actual==set(m),'payload file set mismatch'
for name,expected in m.items():
 f=root/name; assert f.is_file() and not f.is_symlink() and f.resolve().is_relative_to(root); assert f.stat().st_size < 100*1024*1024,'GitHub file limit'; assert hashlib.sha256(f.read_bytes()).hexdigest()==expected,'hash mismatch: '+name
print(f'{len(m)} verified files; destination {target}')
if a.apply:
 shutil.copytree(root,target);subprocess.run(['git','-C',str(repo),'add','--','releases/no015-d23-b'],check=True);print('Staged only. Review git diff --cached --stat; commit and push separately. No workflow or Apple upload executed.')
else: print('Dry run only; use --apply to stage.')
