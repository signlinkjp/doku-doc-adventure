#!/usr/bin/env python3
"""No.015-D28-J: rigged barracuda (5 joints, 4 animated joints, 49 keys, 2 s loop)
-> engine payload with 2 LODs, skinning attributes and baked bone animation.

Source: research/E-073_barracuda-rigged-research.glb from the user's D28-H handoff
(original Mint CC0 mesh + the research rig built by build_rig.py).

Output layout per vertex (25 bytes):
  p int16 x3, n int8 x3, uv uint16 x2, tan int8 x3, bit int8, joints u8 x4, weights u8 x4
"""
import base64
import hashlib
import io
import json
import pathlib
import struct

import numpy as np
from PIL import Image

import models_lib as L

BASE = pathlib.Path(__file__).parent
SRC = BASE / 'zip' / 'research' / 'E-073_barracuda-rigged-research.glb'
OUT = BASE

CT = L.CT
NC = L.NC


def get(js, bin_, idx):
    a = js['accessors'][idx]
    bv = js['bufferViews'][a['bufferView']]
    fmt, size = CT[a['componentType']]
    n = NC[a['type']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride') or size * n
    out = np.zeros((a['count'], n), dtype=np.float64)
    for i in range(a['count']):
        out[i] = struct.unpack_from('<' + fmt * n, bin_, start + i * stride)
    return out


def encode_skin(pos, nrm, uv, j4, w4):
    # per-vertex tangents are not needed for a swimmer: reuse the normal frame
    tan = nrm
    bit = np.ones(len(pos))
    raw = bytearray()
    for i in range(len(pos)):
        px, py, pz = [int(round(max(-32767, min(32767, v * 32760)))) for v in pos[i]]
        nx, ny, nz = [int(round(max(-127, min(127, v * 127)))) for v in nrm[i]]
        tx, ty, tz = [int(round(max(-127, min(127, v * 127)))) for v in tan[i]]
        u = int(round(max(0, min(1, uv[i][0])) * 65535))
        v = int(round(max(0, min(1, uv[i][1])) * 65535))
        raw += struct.pack('<hhhbbbbbbbHH', px, py, pz, nx, ny, nz, tx, ty, tz,
                           127 if bit[i] > 0 else -127, u, v)
        raw += bytes([int(x) for x in j4[i]])
        raw += bytes([int(round(float(x) * 255)) for x in w4[i]])
    return base64.b64encode(bytes(raw)).decode()


def main():
    js, bin_, raw = L.load_glb(SRC)
    prim = js['meshes'][0]['primitives'][0]
    pos = get(js, bin_, prim['attributes']['POSITION'])
    nrm = get(js, bin_, prim['attributes']['NORMAL']) if 'NORMAL' in prim['attributes'] else L.vertex_normals(pos, get(js, bin_, prim['indices']).reshape(-1, 3).astype(np.int64))
    uv = get(js, bin_, prim['attributes']['TEXCOORD_0'])
    j4 = get(js, bin_, prim['attributes']['JOINTS_0']).astype(np.uint8)
    w4 = get(js, bin_, prim['attributes']['WEIGHTS_0'])
    idx = get(js, bin_, prim['indices']).reshape(-1).astype(np.int64)
    # weights are already normalised; quantise and repair the rounding remainder
    wq = np.round(w4 * 255).astype(np.int64)
    wq[np.arange(len(wq)), wq.argmax(1)] += 255 - wq.sum(1)
    wq = np.clip(wq, 0, 255)
    assert np.allclose(wq.sum(1), 255)

    nodes = js['nodes']
    joints = js['skins'][0]['joints']
    ib = get(js, bin_, js['skins'][0]['inverseBindMatrices']).reshape(-1, 4, 4)
    # rest translations from the node hierarchy
    rest = []
    parent = np.eye(4)
    for k in joints:
        n = nodes[k]
        t = n2 = np.eye(4)
        t[:3, 3] = n.get('translation', [0, 0, 0])
        parent = parent @ t
        rest.append(parent[:3, 3].copy())
    rest = np.array(rest)
    anim = js['animations'][0]
    tracks = []
    keys = None
    for ch in anim['channels']:
        s = anim['samplers'][ch['sampler']]
        q = get(js, bin_, s['output'])
        keys = len(q)
        target = joints.index(ch['target']['node'])
        tracks.append((target, q))
    tracks.sort()
    assert len(tracks) == 4 and keys == 49, (len(tracks), keys)

    lo, hi = pos.min(0), pos.max(0)
    center = (lo + hi) / 2
    span = np.maximum(hi - lo, 1e-6)
    k = float(np.max(span))
    P = (pos - center) / k
    N = nrm / np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
    rest_s = (rest - center) / k

    groups = []
    for lod, budget in ((0, 18762), (1, 6000)):
        if lod == 0:
            p2, n2, u2, j2, w2, i2 = P, N, uv, j4, wq / 255.0, idx
        else:
            from scipy.spatial import cKDTree
            p2, n2, u2, i2, tri = L.decimate_quadric(P, N, uv, idx, budget)
            tree = cKDTree(P)
            _, nn = tree.query(p2)
            u2, n2 = uv[nn], N[nn]
            j2, w2 = j4[nn], wq[nn] / 255.0
        groups.append({'v': encode_skin(p2, n2, u2, j2, w2),
                       'i': base64.b64encode(np.ascontiguousarray(i2, dtype='<u2').tobytes()).decode(),
                       'vertices': len(p2), 'tri': len(i2) // 3, 'lod': lod})

    mats = js['materials'][0]
    pbr = mats.get('pbrMetallicRoughness', {})
    maps = []
    sizes = []

    def tex(info, side, alpha=False):
        if not info:
            return None
        img = js['images'][js['textures'][info['index']]['source']]
        bv = js['bufferViews'][img['bufferView']]
        blob = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        im = Image.open(io.BytesIO(blob)).convert('RGBA' if alpha else 'RGB')
        if max(im.size) > side:
            f = side / max(im.size)
            im = im.resize((round(im.size[0] * f), round(im.size[1] * f)), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, 'PNG' if alpha else 'JPEG', **({} if alpha else {'quality': 86, 'optimize': True}))
        return base64.b64encode(buf.getvalue()).decode(), list(im.size), len(buf.getvalue())

    for info, side, alpha in ((pbr.get('baseColorTexture'), 512, False),
                              (mats.get('normalTexture'), 256, False),
                              (pbr.get('metallicRoughnessTexture'), 256, False)):
        t = tex(info, side, alpha)
        t = t or tex(pbr.get('baseColorTexture'), 512, False)
        maps.append(t[0])
        sizes.append(t[1])

    payload = {
        'key': 'barracuda', 'source': SRC.name, 'sha256': hashlib.sha256(raw).hexdigest(),
        'bytes': len(raw), 'tri': sum(g['tri'] for g in groups), 'vertices': sum(g['vertices'] for g in groups),
        'groups': groups, 'maps': maps, 'map_sizes': sizes, 'mime': 'image/jpeg',
        'bspan': [round(float(x), 5) for x in span / k],
        'alpha': 'OPAQUE', 'alphaCut': 0, 'rough': float(pbr.get('roughnessFactor', .7)),
        'metal': float(pbr.get('metallicFactor', .1)), 'repeat': False,
        'license': 'CC0 1.0 (Mint, supplied by the user 2026-12-12)',
        'joints': [round(float(x), 6) for x in rest_s.reshape(-1)],
        'restLocal': [round(float(x), 6) for x in np.diff(np.r_[0, rest_s[:, 2]])],
        'tracks': [[round(float(x), 6) for x in q.reshape(-1)] for _, q in tracks],
        'keys': keys, 'duration': 2.0,
        'animatedJoints': [int(t) for t, _ in tracks],
    }
    (OUT / 'barracuda28j.json').write_text(json.dumps(payload, separators=(',', ':')))
    text = ('/* No.015-D28-J: rigged barracuda - 5 joints, 4 animated joints, 49 keys, 2 s loop.\n'
            '   Built by work/doku-doc-adventure/d28j/build_barracuda.py from the D28-H research GLB. */\n'
            'window.d26Data.barracuda28j(' + json.dumps(payload, separators=(',', ':')) + ');\n')
    (OUT / 'barracuda28j.js').write_text(text)
    print('tris', payload['tri'], 'verts', payload['vertices'], 'payload KB', round(len(text) / 1024, 1),
          'groups', [(g['lod'], g['tri']) for g in groups])


main()
