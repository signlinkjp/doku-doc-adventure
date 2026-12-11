#!/usr/bin/env python3
"""No.015-D27-C: assemble the lazy scenery payload `data/scenery27c.js`.

Inputs (all CC0, supplied by the user 2026-12-12):
  work/props/*/trunk.json, stump.json, roots.json, rocks.json   (converted by convert_props.py)
  Ground083 (river / wetland bed) and Ground037 (moss / forest floor) 1K PBR sets

Output: one JS file calling window.d26Data.props27c({...}); ~1MB, loaded lazily and
independently of the D26 queue, with every texture downscaled (512 albedo / 256 aux).
"""
import base64
import io
import json
import pathlib
import sys

import numpy as np
from PIL import Image

PROPS = pathlib.Path('/workspace/work/props')
OUT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else
                   'releases/no015-d27-c/japan/web/data/scenery27c.js')


def jpg(path, side, quality, mode='RGB'):
    im = Image.open(path)
    im = im.convert(mode if mode == 'RGB' else 'RGB')
    if max(im.size) > side:
        k = side / max(im.size)
        im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=quality, optimize=True)
    return base64.b64encode(buf.getvalue()).decode(), im.size, len(buf.getvalue())


def orm(ao, rough, side):
    r = Image.open(rough).convert('L')
    a = Image.open(ao).convert('L') if ao else None
    if max(r.size) > side:
        k = side / max(r.size)
        size = (max(1, round(r.size[0] * k)), max(1, round(r.size[1] * k)))
        r = r.resize(size, Image.LANCZOS)
        if a:
            a = a.resize(size, Image.LANCZOS)
    rr = np.asarray(r, dtype=np.uint8)
    out = np.zeros((rr.shape[0], rr.shape[1], 3), dtype=np.uint8)
    out[..., 0] = np.asarray(a, dtype=np.uint8) if a else 220
    out[..., 1] = rr
    out[..., 2] = 0
    buf = io.BytesIO()
    Image.fromarray(out).save(buf, 'JPEG', quality=82, optimize=True)
    return base64.b64encode(buf.getvalue()).decode(), (rr.shape[1], rr.shape[0]), len(buf.getvalue())


def ground_entry(name, folder, colour, normal, rough, ao):
    a, asz, _ = jpg(folder / colour, 512, 84)
    n, nsz, _ = jpg(folder / normal, 256, 84)
    o, osz, _ = orm(folder / ao if ao else None, folder / rough, 256)
    return {'source': f'{name} (CC0 1K PBR, downscaled)', 'license': 'CC0 (user supplied 2026-12-12 attachment)',
            'tri': 0, 'triSource': 0, 'vertices': 0, 'groups': [], 'maps': [a, n, o],
            'map_sizes': [list(asz), list(nsz), list(osz)],
            'rough': 1.0, 'metal': 0.0, 'mime': 'image/jpeg', 'repeat': True,
            'occlusion_declared': False, 'alpha': 'OPAQUE', 'skins': 0, 'animations': 0}


def main():
    payload = {}
    for f, key in [('dead_tree_trunk_1k.gltf/trunk.json', 'trunk'), ('tree_stump_01_1k.gltf/stump.json', 'stump'),
                   ('root_cluster_02_1k.gltf/roots.json', 'roots'), ('rock_moss_set_01_1k.gltf/rocks.json', 'rocks')]:
        d = json.loads((PROPS / f).read_text())
        payload.update(d)
        print(key, 'groups', len(d[key]['groups']), 'tri', d[key]['tri'])
    g083 = PROPS / 'Ground083_1K'
    g037 = PROPS / 'Ground037_1K'
    payload['bed083'] = ground_entry('Ground083 river/wetland bed', g083, 'Ground083_1K-PNG_Color.png',
                                     'Ground083_1K-PNG_NormalGL.png', 'Ground083_1K-PNG_Roughness.png',
                                     'Ground083_1K-PNG_AmbientOcclusion.png')
    payload['floor037'] = ground_entry('Ground037 moss/forest floor', g037, 'Ground037_1K-PNG_Color.png',
                                       'Ground037_1K-PNG_NormalGL.png', 'Ground037_1K-PNG_Roughness.png',
                                       'Ground037_1K-PNG_AmbientOcclusion.png')
    text = ('/* No.015-D27-C scenery payload: CC0 props + ground materials, downscaled.\n'
            '   Built by patches/no015-d27c/build_scenery_payload.py. Lazy: loaded after first paint. */\n'
            'window.d26Data.props27c(' + json.dumps(payload, separators=(',', ':')) + ');\n')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding='utf-8')
    print('wrote', OUT, round(len(text) / 1024, 1), 'KB')


main()
