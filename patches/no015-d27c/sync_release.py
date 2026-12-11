#!/usr/bin/env python3
"""Keep `japan/web`, `japan/ios/DokuDoc/Web` and `development/web` in sync.

japan/web is the source of truth for everything except the three files that define the
edition (app/main.js, data/curriculum.js, data/wild.js), which development keeps its own.
The iOS bundle must be byte-identical to japan/web (preflight_d9.py enforces it).
"""
import pathlib
import shutil
import sys

REL = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d27-c')
JA = REL / 'japan' / 'web'
DEV = REL / 'development' / 'web'
IOS = REL / 'japan' / 'ios' / 'DokuDoc' / 'Web'
DEV_OWN = {'app/main.js', 'data/curriculum.js', 'data/wild.js'}


def copy_tree(src, dst, skip=()):
    for p in sorted(src.rglob('*')):
        if not p.is_file():
            continue
        rel = p.relative_to(src).as_posix()
        if rel in skip:
            continue
        q = dst / rel
        q.parent.mkdir(parents=True, exist_ok=True)
        if not q.exists() or q.read_bytes() != p.read_bytes():
            shutil.copy2(p, q)
    return sorted(p.relative_to(dst).as_posix() for p in dst.rglob('*') if p.is_file())


def main():
    copy_tree(JA, IOS)
    # development: mirror shared files, keep the three edition files it already has
    for p in sorted(JA.rglob('*')):
        if not p.is_file():
            continue
        rel = p.relative_to(JA).as_posix()
        if rel in DEV_OWN:
            continue
        q = DEV / rel
        q.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, q)
    # remove files that no longer exist in japan/web (except the edition files)
    ja_set = {p.relative_to(JA).as_posix() for p in JA.rglob('*') if p.is_file()}
    for p in sorted(DEV.rglob('*')):
        if p.is_file():
            rel = p.relative_to(DEV).as_posix()
            if rel not in ja_set and rel not in DEV_OWN:
                p.unlink()
                print('removed stale', rel)
    print('synced', len(ja_set), 'files to iOS Web and development/web')


if __name__ == '__main__':
    main()
