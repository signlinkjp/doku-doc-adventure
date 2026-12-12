#!/usr/bin/env python3
"""No.015-D28-F: convert the selected CC0 GLB models into the game engine payload.

Each model becomes one or more engine entries (one per material, because the engine
shares three maps per entry). Every entry carries two LOD levels of geometry; both
levels share the entry's textures, so a model costs one texture set no matter how
far the player stands from it.

    python3 build_models.py            # writes work/d28f/models28f.json + report
"""
import base64
import hashlib
import io
import json
import pathlib
import struct
import sys

import numpy as np
from PIL import Image

SRC = pathlib.Path('/workspace/downloads/DOKU-DOC-D28E-free3d/models-512')
OUT = pathlib.Path('/workspace/work/doku-doc-adventure/d28f')

CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def load_glb(path):
    b = path.read_bytes()
    off, chunks = 12, []
    while off < len(b):
        clen, ctype = struct.unpack('<II', b[off:off + 8])
        chunks.append((ctype, b[off + 8:off + 8 + clen]))
        off += 8 + clen
    js = json.loads(chunks[0][1])
    bin_ = next(c for t, c in chunks if t == 0x004E4942)
    return js, bin_, b


def read_accessor(js, bin_, idx):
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


def node_matrix(node):
    if 'matrix' in node:
        return np.array(node['matrix'], dtype=np.float64).reshape(4, 4).T
    T = np.eye(4)
    t = node.get('translation', [0, 0, 0])
    r = node.get('rotation', [0, 0, 0, 1])
    s = node.get('scale', [1, 1, 1])
    x, y, z, w = r
    R = np.array([
        [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
        [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
        [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    M = np.eye(4)
    M[:3, :3] = R * np.array(s)
    M[:3, 3] = t
    return M


def face_normals(pos, tri):
    p0, p1, p2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    n = np.cross(p1 - p0, p2 - p0)
    return n


def vertex_normals(pos, tri):
    n = np.zeros_like(pos)
    fn = face_normals(pos, tri)
    for k in range(3):
        np.add.at(n, tri[:, k], fn)
    ln = np.linalg.norm(n, axis=1)
    bad = ln < 1e-12
    n[bad] = [0, 1, 0]
    ln = np.maximum(np.linalg.norm(n, axis=1), 1e-12)
    return n / ln[:, None]


def primitives(js, bin_):
    """Yield (material_index, node_name, pos, nrm, uv, idx)."""
    out = []

    def visit(ni, parent):
        node = js['nodes'][ni]
        M = parent @ node_matrix(node)
        if 'mesh' in node:
            for pi, prim in enumerate(js['meshes'][node['mesh']]['primitives']):
                ut = prim.get('mode', 4)
                if ut != 4:
                    continue
                at = prim['attributes']
                pos = read_accessor(js, bin_, at['POSITION'])
                nrm = read_accessor(js, bin_, at['NORMAL']) if 'NORMAL' in at else None
                uv = read_accessor(js, bin_, at['TEXCOORD_0']) if 'TEXCOORD_0' in at else np.zeros((len(pos), 2))
                idx = read_accessor(js, bin_, prim['indices']).reshape(-1).astype(np.int64) if 'indices' in prim \
                    else np.arange(len(pos), dtype=np.int64)
                pos = pos @ M[:3, :3].T + M[:3, 3]
                if nrm is not None:
                    nrm = nrm @ np.linalg.inv(M[:3, :3]).T
                else:
                    nrm = vertex_normals(pos, idx.reshape(-1, 3))
                out.append((prim.get('material', 0), node.get('name', 'node%d' % ni) + '#%d' % pi, pos, nrm, uv, idx))

        for c in node.get('children', []):
            visit(c, M)

    scene = js['scenes'][js.get('scene', 0)]
    for ni in scene['nodes']:
        visit(ni, np.eye(4))
    return out


def seam_index(pos, uv):
    """Sub-index per vertex so that clusters never merge across a UV seam."""
    q = np.round(pos, 5)
    key = q[:, 0] * 73856093 + q[:, 1] * 19349663 + q[:, 2] * 83492791
    order = np.argsort(key, kind='stable')
    sub = np.zeros(len(pos), dtype=np.int64)
    prev = None
    groups = {}
    for i in order:
        k = key[i]
        groups.setdefault(k, []).append(i)
    for k, ids in groups.items():
        if len(ids) == 1:
            continue
        ids.sort(key=lambda i: (round(uv[i][0], 4), round(uv[i][1], 4)))
        for j, i in enumerate(ids[:4]):
            sub[i] = j
    return sub


def decimate_quadric(pos, nrm, uv, idx, target):
    """Quadric edge collapse for the silhouette, UV/normal carried from the nearest
    original vertex so the texture never averages across a UV island."""
    import fast_simplification
    from scipy.spatial import cKDTree
    tri = idx.reshape(-1, 3)
    if len(tri) <= target:
        return pos, nrm, uv, idx, len(tri)
    ratio = max(0.02, min(0.98, 1.0 - target / len(tri)))
    v2, f2 = fast_simplification.simplify(pos.astype(np.float32), tri.astype(np.int32), ratio)
    v2 = np.asarray(v2, dtype=np.float64)
    f2 = np.asarray(f2, dtype=np.int64)
    if len(f2) == 0:
        return pos, nrm, uv, idx, len(tri)
    tree = cKDTree(pos)
    _, nn = tree.query(v2)
    uv2 = uv[nn]
    nrm2 = nrm[nn]
    nrm2 /= np.maximum(np.linalg.norm(nrm2, axis=1, keepdims=True), 1e-9)
    # drop duplicated faces introduced by the collapse
    _, keep = np.unique(np.sort(f2, axis=1), axis=0, return_index=True)
    f2 = f2[np.sort(keep)]
    f2 = f2[(f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2])]
    return v2, nrm2, uv2, f2.reshape(-1), len(f2)


def decimate_cluster(pos, nrm, uv, idx, target):
    """UV-seam-aware vertex clustering: keeps silhouettes, never bleeds UV islands."""
    tri = idx.reshape(-1, 3)
    if len(tri) <= target:
        return pos, nrm, uv, idx, len(tri)
    lo, hi = pos.min(axis=0), pos.max(axis=0)
    span = np.maximum(hi - lo, 1e-6)
    sub = seam_index(pos, uv)
    best = (pos, nrm, uv, idx, len(tri))
    for res in (192, 160, 128, 104, 84, 68, 54, 44, 36, 28, 22, 16, 12):
        cell = np.floor((pos - lo) / span * res).astype(np.int64)
        key = ((cell[:, 0] * (res + 1) + cell[:, 1]) * (res + 1) + cell[:, 2]) * 4 + sub
        uniq, inv = np.unique(key, return_inverse=True)
        newpos = np.zeros((len(uniq), 3))
        newuv = np.zeros((len(uniq), 2))
        newn = np.zeros((len(uniq), 3))
        cnt = np.zeros(len(uniq))
        np.add.at(newpos, inv, pos)
        np.add.at(newuv, inv, uv)
        np.add.at(newn, inv, nrm)
        np.add.at(cnt, inv, 1)
        newpos /= cnt[:, None]
        newuv /= cnt[:, None]
        newn /= np.maximum(np.linalg.norm(newn, axis=1), 1e-9)[:, None]
        t = inv[tri]
        t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
        _, keep = np.unique(np.sort(t, axis=1), axis=0, return_index=True)
        t = t[np.sort(keep)]
        best = (newpos, newn, newuv, t.reshape(-1), len(t))
        if len(t) <= target:
            break
    return best


def tangents(pos, nrm, uv, idx):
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
    ax = np.tile(np.array([1.0, 0, 0]), (len(pos), 1))
    ax[np.abs(nrm[:, 0]) > .9] = [0, 1.0, 0]
    fb = ax - nrm * np.sum(ax * nrm, axis=1, keepdims=True)
    tan[bad] = fb[bad]
    tan /= np.maximum(np.linalg.norm(tan, axis=1), 1e-9)[:, None]
    bit = np.where(np.sum(np.cross(nrm, tan) * B, axis=1) < 0, -1.0, 1.0)
    return tan, bit


def encode(pos, nrm, uv, idx):
    tan, bit = tangents(pos, nrm, uv, idx)
    raw = bytearray()
    for i in range(len(pos)):
        px, py, pz = [int(round(max(-32767, min(32767, v * 32760)))) for v in pos[i]]
        nx, ny, nz = [int(round(max(-127, min(127, v * 127)))) for v in nrm[i]]
        tx, ty, tz = [int(round(max(-127, min(127, v * 127)))) for v in tan[i]]
        u = int(round(max(0, min(1, uv[i][0])) * 65535))
        v = int(round(max(0, min(1, uv[i][1])) * 65535))
        raw += struct.pack('<hhhbbbbbbbHH', px, py, pz, nx, ny, nz, tx, ty, tz, 127 if bit[i] > 0 else -127, u, v)
    return (base64.b64encode(bytes(raw)).decode(),
            base64.b64encode(np.ascontiguousarray(idx, dtype='<u2').tobytes()).decode())


def baked_texture(js, bin_, texinfo, side, quality, keep_alpha=False):
    if not texinfo:
        return None
    img = js['images'][js['textures'][texinfo['index']]['source']]
    bv = js['bufferViews'][img['bufferView']]
    raw = bin_[bv.get('byteOffset', 0): bv.get('byteOffset', 0) + bv['byteLength']]
    im = Image.open(io.BytesIO(raw))
    if keep_alpha:
        im = im.convert('RGBA')
    else:
        im = im.convert('RGB')
    if max(im.size) > side:
        k = side / max(im.size)
        im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
    buf = io.BytesIO()
    if keep_alpha:
        im.save(buf, 'PNG', optimize=True)
    else:
        im.save(buf, 'JPEG', quality=quality, optimize=True)
    return base64.b64encode(buf.getvalue()).decode(), tuple(im.size), len(buf.getvalue())


def material_maps(js, bin_, mat, albedo_px, aux_px, keep_alpha, suppress_bright_alpha):
    pbr = mat.get('pbrMetallicRoughness', {})
    alb = baked_texture(js, bin_, pbr.get('baseColorTexture'), albedo_px, 86, keep_alpha)
    nor = baked_texture(js, bin_, mat.get('normalTexture'), aux_px, 88)
    orm = baked_texture(js, bin_, pbr.get('metallicRoughnessTexture'), aux_px, 84)
    if alb is None:
        return None
    if nor is None:
        nor = alb
    if orm is None:
        orm = alb
    return [alb[0], nor[0], orm[0]], [list(alb[1]), list(nor[1]), list(orm[1])]


def build_model(spec):
    path = SRC / spec['file']
    js, bin_, raw = load_glb(path)
    mats = js.get('materials', [{}])
    prims = primitives(js, bin_)
    allpos = np.vstack([p[2] for p in prims])
    lo, hi = allpos.min(axis=0), allpos.max(axis=0)
    center = (lo + hi) / 2
    span = np.maximum(hi - lo, 1e-6)
    k = float(np.max(span))

    materials = sorted({p[0] for p in prims})
    tri_src = {m: sum(len(p[5]) // 3 for p in prims if p[0] == m) for m in materials}
    total_src = sum(tri_src.values())
    entries = {}
    stats = {'file': spec['file'], 'name': spec['jp'], 'src_tris': total_src, 'materials': len(materials), 'parts': {}}

    for m in materials:
        mat = mats[m] if m < len(mats) else {}
        alpha_mode = mat.get('alphaMode', 'OPAQUE')
        share = tri_src[m] / total_src
        bud0 = max(220, int(round(spec['budget'] * share)))
        bud1 = max(120, int(round(spec['lod1'] * share)))
        groups = []
        for lod, bud in (((0, bud0),) if not spec.get('lod1') else ((0, bud0), (1, bud1))):
            for (mi, name, pos, nrm, uv, idx) in [p for p in prims if p[0] == m]:
                per_prim = max(150, bud // max(1, len([p for p in prims if p[0] == m])))
                fn = decimate_quadric if spec.get('method', 'quadric') == 'quadric' else decimate_cluster
                p2, n2, u2, i2, tri = fn(pos, nrm, uv, idx, per_prim)
                if tri > per_prim * 1.35:  # planar / non-manifold cards: quadric saturates
                    p2, n2, u2, i2, tri = decimate_cluster(p2, n2, u2, np.asarray(i2, dtype=np.int64).reshape(-1), per_prim)
                p2 = (p2 - center) / k
                n2 /= np.maximum(np.linalg.norm(n2, axis=1, keepdims=True), 1e-9)
                v, ii = encode(p2, n2, u2, i2)
                groups.append({'v': v, 'i': ii, 'vertices': len(p2), 'tri': tri, 'lod': lod,
                               'span': [round(float(x), 5) for x in (hi - lo) / k], 'name': name})
        keep_alpha = alpha_mode in ('MASK', 'BLEND')
        maps = material_maps(js, bin_, mat, spec.get('tex', 512), spec.get('aux', 128), keep_alpha,
                             spec.get('suppress_bright_alpha', False))
        if maps is None:
            continue
        key = spec['key'] if len(materials) == 1 else f"{spec['key']}-{spec.get('suffix', {}).get(str(m), 'p%d' % m)}"
        pbr = mat.get('pbrMetallicRoughness', {})
        entry = {
            'source': path.name, 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw),
            'tri': sum(g['tri'] for g in groups), 'triSource': tri_src[m],
            'vertices': sum(g['vertices'] for g in groups), 'groups': groups,
            'maps': maps[0], 'map_sizes': maps[1], 'mime': 'image/png' if keep_alpha else 'image/jpeg',
            'skins': 0, 'animations': 0,
            'alpha': alpha_mode, 'alphaCut': 0.5 if alpha_mode == 'MASK' else (0.28 if alpha_mode == 'BLEND' else 0),
            'occlusion_declared': False,
            'rough': float(pbr.get('roughnessFactor', 1.0)), 'metal': float(pbr.get('metallicFactor', 1.0)),
            'repeat': False, 'bundle': spec['key'], 'jp': spec['jp'],
            'license': 'CC0 1.0 (Mint / Poly Haven, supplied by the user 2026-12-12)',
            'bspan': [round(float(x), 5) for x in span / k],
            'lods': [sum(1 for g in groups if g['lod'] == 0), sum(1 for g in groups if g['lod'] == 1)],
        }
        entries[key] = entry
        stats['parts'][key] = {'tri': entry['tri'], 'triSource': tri_src[m], 'groups': len(groups),
                               'alpha': alpha_mode, 'maps_kb': [round(len(x) / 1365.3) for x in maps[0]]}
    stats['bspan'] = [round(float(x), 4) for x in span / k]
    stats['entries'] = list(entries)
    return entries, stats


def main():
    spec_path = OUT / 'selection.json'
    specs = json.loads(spec_path.read_text())
    payload, report = {}, []
    for spec in specs:
        entries, stats = build_model(spec)
        payload.update(entries)
        report.append(stats)
        print(f"{spec['key']:14s} src {stats['src_tris']:6d} -> " +
              ' '.join(f"{k.split('/')[-1]}:{v['tri']}" for k, v in stats['parts'].items()), flush=True)
    (OUT / 'models28f.json').write_text(json.dumps(payload, separators=(',', ':')))
    text = ('/* No.015-D28-F model payload: CC0 GLB models (Mint / Poly Haven), 2 LODs each.\n'
            '   Built by work/doku-doc-adventure/d28f/build_models.py. Lazy: loaded after first paint. */\n'
            'window.d26Data.models28f(' + json.dumps(payload, separators=(',', ':')) + ');\n')
    dest = pathlib.Path('/workspace/work/doku-doc-adventure/repo/patches/no015-d28f/models28f.js')
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(text)
    (OUT / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=1))
    print('entries', len(payload), 'payload KB', round(len(text) / 1024, 1),
          'tri', sum(e['tri'] for e in payload.values()))


