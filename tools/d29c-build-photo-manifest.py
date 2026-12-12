#!/usr/bin/env python3
"""D29-C: turn the photo ledger into the app manifest and verify bundled files."""
import hashlib
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LEDGER = os.path.join(ROOT, 'research', 'd29c-photo-ledger.json')
TARGETS = os.path.join(ROOT, 'research', 'd29b-photo-targets.json')
WEB_ROOTS = [os.path.join(ROOT, 'releases', 'no015-d27-c', p, 'web')
             for p in ('development', 'japan')]

ledger = json.load(open(LEDGER, encoding='utf-8'))
names = {t['id']: t['name'] for t in json.load(open(TARGETS, encoding='utf-8'))['targets']}

photos = {}
for rec in sorted(ledger['records'], key=lambda r: r['id']):
    for web in WEB_ROOTS:
        path = os.path.join(web, rec['appPhoto']['path'])
        with open(path, 'rb') as fh:
            digest = hashlib.sha256(fh.read()).hexdigest()
        assert digest == rec['appPhoto']['sha256'], 'sha mismatch %s' % path
        assert os.path.getsize(path) == rec['appPhoto']['bytes'], 'size mismatch %s' % path
    photos[rec['id']] = {
        'name': names.get(rec['id'], rec['name']),
        'taxon': rec['taxon'],
        'identification': rec['identification'],
        'photo': rec['appPhoto']['path'],
        'thumb': rec['appThumb']['path'],
        'credit': rec['credit'],
        'license': rec['license'],
        'licenseUrl': rec['licenseUrl'],
        'source': rec['source'],
        'width': rec['appPhoto']['width'],
        'height': rec['appPhoto']['height'],
        'bytes': rec['appPhoto']['bytes'],
        'sha256': rec['appPhoto']['sha256'],
        'thumbSha256': rec['appThumb']['sha256'],
    }

body = json.dumps(photos, ensure_ascii=False, separators=(',', ':'))
js = ('/* No.015-D29-C: 100 real reference photographs, each with file page, author, licence and SHA-256.\n'
      '   Ledger: research/d29c-photo-ledger.json  Collector: tools/d29c-collect-photos.py\n'
      '   Photos are reference material only; never identify a species from a photo alone. */\n'
      'window.DokuPhotosD29C={count:%d,photos:%s};\n' % (len(photos), body))
for web in WEB_ROOTS + [os.path.join(ROOT, 'releases', 'no015-d27-c', 'japan', 'ios', 'DokuDoc', 'Web')]:
    out = os.path.join(web, 'data', 'photos29c.js')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write(js)

total = sum(os.path.getsize(os.path.join(WEB_ROOTS[0], p['photo'])) for p in photos.values())
print(json.dumps({'photos': len(photos), 'jsBytes': len(js.encode()), 'photoBytes': total}, ensure_ascii=False))
