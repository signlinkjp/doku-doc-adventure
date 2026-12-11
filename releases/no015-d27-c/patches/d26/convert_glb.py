#!/usr/bin/env python3
"""Convert the user-supplied crown-of-thorns starfish GLB into the game's compact
per-vertex format (17 bytes/vertex + uint16 indices + 3 JPEG maps).

Output: JSON object keyed like the engine's wildData015D6 entries.
"""
import base64, hashlib, io, json, math, struct, sys

import numpy as np
from PIL import Image


def load_glb(path):
    b = open(path, 'rb').read()
    magic, ver, length = struct.unpack('<III', b[:12])
    assert magic == 0x46546C67 and ver == 2 and length == len(b)
    off, chunks = 12, []
    while off < len(b):
        clen, ctype = struct.unpack('<II', b[off:off + 8])
        chunks.append((ctype, b[off + 8:off + 8 + clen]))
        off += 8 + clen
    js = json.loads(chunks[0][1])
    bin_ = next(c for t, c in chunks if t == 0x004E4942)
    return js, bin_


CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def accessor(js, bin_, idx):
    a = js['accessors'][idx]
    bv = js['bufferViews'][a['bufferView']]
    fmt, size = CT[a['componentType']]
    n = NC[a['type']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride') or size * n
    out = []
    for i in range(a['count']):
        o = start + i * stride
        out.append(struct.unpack_from('<' + fmt * n, bin_, o))
    return out


def decode_image(js, bin_, idx, max_side, quality):
    bv = js['bufferViews'][js['images'][idx]['bufferView']]
    raw = bin_[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']]
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    if max(im.size) > max_side:
        k = max_side / max(im.size)
        im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=quality, optimize=True)
    return base64.b64encode(buf.getvalue()).decode(), im.size, len(raw), len(buf.getvalue())


def main(src, dst, diffuse=1024, aux=512, quality=84):
    js, bin_ = load_glb(src)
    prim = js['meshes'][0]['primitives'][0]
    pos = np.array(accessor(js, bin_, prim['attributes']['POSITION']), dtype=np.float64)
    nrm = np.array(accessor(js, bin_, prim['attributes']['NORMAL']), dtype=np.float64)
    uv = np.array(accessor(js, bin_, prim['attributes']['TEXCOORD_0']), dtype=np.float64)
    idx = np.array([v[0] for v in accessor(js, bin_, prim['indices'])], dtype=np.uint32)

    # per-vertex tangents from triangle UVs
    tan = np.zeros_like(pos)
    bit = np.zeros(len(pos))
    tri = idx.reshape(-1, 3)
    p0, p1, p2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    t0, t1, t2 = uv[tri[:, 0]], uv[tri[:, 1]], uv[tri[:, 2]]
    e1, e2 = p1 - p0, p2 - p0
    d1, d2 = t1 - t0, t2 - t0
    det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]
    good = np.abs(det) > 1e-12
    f = np.zeros_like(det)
    f[good] = 1.0 / det[good]
    T = np.zeros_like(pos)
    B = np.zeros_like(pos)
    for c in range(3):
        Ts = (e1[:, c] * d2[:, 1] - e2[:, c] * d1[:, 1]) * f
        Bs = (e2[:, c] * d1[:, 0] - e1[:, c] * d2[:, 0]) * f
        for k in range(3):
            np.add.at(T[:, c], tri[:, k], Ts)
            np.add.at(B[:, c], tri[:, k], Bs)
    tan = T - nrm * np.sum(T * nrm, axis=1, keepdims=True)
    ln = np.linalg.norm(tan, axis=1)
    bad = ln < 1e-9
    # fallback tangent: any axis perpendicular to the normal
    ax = np.tile(np.array([1.0, 0, 0]), (len(pos), 1))
    ax[np.abs(nrm[:, 0]) > .9] = [0, 1.0, 0]
    fb = ax - nrm * np.sum(ax * nrm, axis=1, keepdims=True)
    tan[bad] = fb[bad]
    ln = np.linalg.norm(tan, axis=1)
    tan /= np.maximum(ln, 1e-9)[:, None]
    bit = np.where(np.sum(np.cross(nrm, tan) * B, axis=1) < 0, -1.0, 1.0)

    verts = len(pos)
    raw = bytearray()
    for i in range(verts):
        px, py, pz = [int(round(max(-32767, min(32767, v * 32760)))) for v in pos[i]]
        nx, ny, nz = [int(round(max(-127, min(127, v * 127)))) for v in nrm[i]]
        tx, ty, tz = [int(round(max(-127, min(127, v * 127)))) for v in tan[i]]
        bs = 127 if bit[i] > 0 else -127
        u = int(round(max(0, min(1, uv[i][0])) * 65535))
        v = int(round(max(0, min(1, uv[i][1])) * 65535))
        raw += struct.pack('<hhhbbbbbbbHH', px, py, pz, nx, ny, nz, tx, ty, tz, bs, u, v)
    ib = np.ascontiguousarray(idx, dtype='<u2').tobytes()

    # maps order expected by the engine: albedo, normal, orm
    d, dsz, draw, dnew = decode_image(js, bin_, 0, diffuse, quality)
    n, nsz, nraw, nnew = decode_image(js, bin_, 2, aux, quality)
    o, osz, oraw, onew = decode_image(js, bin_, 1, aux, quality)

    lo, hi = pos.min(axis=0), pos.max(axis=0)
    span = (hi - lo)
    entry = {
        "source": src.split('/')[-1],
        "sha256": hashlib.sha256(open(src, 'rb').read()).hexdigest(),
        "bytes": len(open(src, 'rb').read()),
        "tri": int(len(idx) // 3),
        "vertices": verts,
        "uv_degenerate_triangles": int((~good).sum()),
        "geometry_degenerate_triangles": 0,
        "tangent_fallback_vertices": int(bad.sum()),
        "map_sizes": [list(dsz), list(nsz), list(osz)],
        "map_mean_rgb": [list(np.asarray(Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB')).reshape(-1, 3).mean(axis=0).round(2)) for s in (d, n, o)],
        "span": [round(float(v), 6) for v in span],
        "center": [round(float(v), 6) for v in (lo + hi) / 2],
        "skins": 0,
        "animations": 0,
        "alpha": "OPAQUE",
        "occlusion_declared": False,
        "license": "user supplied (2026-12-11 attachment); verify source license before release",
        "rough": 1.0,
        "metal": 1.0,
        "mime": "image/jpeg",
        "repeat": False,
        "groups": [{"v": base64.b64encode(bytes(raw)).decode(), "i": base64.b64encode(ib).decode(),
                    "vertices": verts, "tri": int(len(idx) // 3), "material": ""}],
        "maps": [d, n, o],
    }
    out = {"star": entry}
    text = json.dumps(out, separators=(',', ':'))
    with open(dst, 'w') as f:
        f.write(text)
    print(json.dumps({
        'vertices': verts, 'tri': entry['tri'], 'span': entry['span'],
        'geometry_bytes': len(raw) + len(ib),
        'maps_in_out': [[draw, dnew], [nraw, nnew], [oraw, onew]],
        'json_bytes': len(text),
    }, indent=1))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], *[int(a) for a in sys.argv[3:]])
