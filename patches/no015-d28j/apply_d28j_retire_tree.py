#!/usr/bin/env python3
"""No.015-D28-J: retire the D22-I island-tree payload (5.7 MB) now that the
high-detail tree with a repaired leaf alpha draws in its place.

* drops data/islands.js from the D26 load queue and from every zone's need list,
* deletes the payload from the three editions,
* updates the D26 suite's payload assertion.

    python3 patches/no015-d28j/apply_d28j_retire_tree.py [release_dir]
"""
import pathlib
import sys

REL = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d27-c')
EDITIONS = ['japan/web', 'development/web', 'japan/ios/DokuDoc/Web']


def patch_render(path):
    s = path.read_text(encoding='utf-8')
    if "'data/islands.js'" not in s:
        print('queue already clean', path)
        return
    s = s.replace("'data/nature.js','data/islands.js','data/wild.js'", "'data/nature.js','data/wild.js'")
    s = s.replace(",'data/nature.js','data/islands.js']", ",'data/nature.js']")
    s = s.replace("'data/nature.js','data/islands.js']", "'data/nature.js']")
    s = s.replace(",'data/islands.js'", "")
    assert "'data/islands.js'" not in s, path
    path.write_text(s, encoding='utf-8')
    print('patched queue', path)


def patch_test(path):
    s = path.read_text(encoding='utf-8')
    old = "ck('nature + island payload loaded', st['counts']['nature'] == 3 and st['counts']['islands'] == 3)"
    if old in s:
        s = s.replace(old, "ck('nature payload loaded; D22-I island payload retired for the D28-J tree',\n           st['counts']['nature'] == 3 and st['counts']['islands'] == 0)")
        path.write_text(s, encoding='utf-8')
        print('patched test', path)


for ed in EDITIONS:
    patch_render(REL / ed / 'app' / 'render.js')
    f = REL / ed / 'data' / 'islands.js'
    if f.exists():
        f.unlink()
        print('removed', f)
patch_test(REL / 'japan' / 'web' / 'test_d26.py')
patch_test(REL / 'development' / 'web' / 'test_d26.py')
