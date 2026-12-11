#!/usr/bin/env python3
"""No.015-D27-C: convert a CC0 .gltf prop set into one engine entry with N groups.

Each scene node (or the whole file with `--merge`) becomes one group: geometry is
centred and normalised so its longest side is 1.0, encoded in the engine's 17-byte
vertex format with uint16 indices. The three maps are shared by every group, so the
whole set costs one texture upload.

Usage:
  convert_props.py <dir> <name> <tri_budget_total> [albedo_px] [aux_px] [--merge]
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

CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def read_accessor(gltf, bin_, idx):
    a = gltf['accessors'][idx]
    bv = gltf['bufferViews'][a['bufferView']]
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


def parts(gltf, bin_, merge=False):
    """Yield (name, pos, nrm, uv, idx) per node (or merged)."""
    out = []

    def visit(ni, parent):
        node = gltf['nodes'][ni]
        M = parent @ node_matrix(node)
        if 'mesh' in node:
            P, N, U, I, off = [], [], [], [], 0
            for prim in gltf['meshes'][node['mesh']]['primitives']:
                pos = read_accessor(gltf, bin_, prim['attributes']['POSITION'])
                nrm = read_accessor(gltf, bin_, prim['attributes']['NORMAL']) if 'NORMAL' in prim['attributes'] else np.zeros_like(pos)
                uv = read_accessor(gltf, bin_, prim['attributes']['TEXCOORD_0'])
                idx = read_accessor(gltf, bin_, prim['indices']).reshape(-1).astype(np.int64)
                P.append(pos @ M[:3, :3].T + M[:3, 3])
                N.append(nrm @ np.linalg.inv(M[:3, :3]).T)
                U.append(uv)
                I.append(idx + off)
                off += len(pos)
            out.append((node.get('name', 'node%d' % ni), np.vstack(P), np.vstack(N), np.vstack(U), np.concatenate(I)))
        for c in node.get('children', []):
            visit(c, M)

    for ni in gltf['scenes'][gltf.get('scene', 0)]['nodes']:
        visit(ni, np.eye(4))
    if merge:
        P = np.vstack([o[1] for o in out]); N = np.vstack([o[2] for o in out])
        U = np.vstack([o[3] for o in out]); I = []; off = 0
        for o in out:
            I.append(o[4] + off); off += len(o[1])
        return [('merged', P, N, U, np.concatenate(I))]
    return out


def decimate(pos, nrm, uv, idx, budget):
    tri = idx.reshape(-1, 3)
    lo, hi = pos.min(axis=0), pos.max(axis=0)
    span = np.maximum(hi - lo, 1e-6)
    for res in (256, 192, 128, 96, 64, 48, 32, 24, 16, 12):
        if len(tri) <= budget:
            break
        cell = np.floor((pos - lo) / span * res).astype(np.int64)
        key = cell[:, 0] * (res + 1) * (res + 1) + cell[:, 1] * (res + 1) + cell[:, 2]
        uniq, inv = np.unique(key, return_inverse=True)
        newpos = np.zeros((len(uniq), 3)); newuv = np.zeros((len(uniq), 2)); newn = np.zeros((len(uniq), 3))
        cnt = np.zeros(len(uniq))
        np.add.at(newpos, inv, pos); np.add.at(newuv, inv, uv); np.add.at(newn, inv, nrm); np.add.at(cnt, inv, 1)
        newpos /= cnt[:, None]; newuv /= cnt[:, None]
        newn /= np.maximum(np.linalg.norm(newn, axis=1), 1e-9)[:, None]
        t = inv[tri]
        t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
        _, uq = np.unique(np.sort(t, axis=1), axis=0, return_index=True)
        pos, uv, nrm, tri = newpos, newuv, newn, t[np.sort(uq)]
    return pos, nrm, uv, tri.reshape(-1)


def tangents(pos, nrm, uv, idx):
    tri = idx.reshape(-1, 3)
    p0, p1, p2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    t0, t1, t2 = uv[tri[:, 0]], uv[tri[:, 1]], uv[tri[:, 2]]
    e1, e2 = p1 - p0, p2 - p0
    d1, d2 = t1 - t0, t2 - t0
    det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]
    good = np.abs(det) > 1e-12
    f = np.zeros_like(det); f[good] = 1.0 / det[good]
    T = np.zeros_like(pos); B = np.zeros_like(pos)
    for c in range(3):
        Ts = (e1[:, c] * d2[:, 1] - e2[:, c] * d1[:, 1]) * f
        Bs = (e2[:, c] * d1[:, 0] - e1[:, c] * d2[:, 0]) * f
        for k in range(3):
            np.add.at(T[:, c], tri[:, k], Ts); np.add.at(B[:, c], tri[:, k], Bs)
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
    return base64.b64encode(bytes(raw)).decode(), base64.b64encode(np.ascontiguousarray(idx, dtype='<u2').tobytes()).decode()


def img_bytes(path, max_side, quality):
    im = Image.open(path).convert('RGB')
    if max(im.size) > max_side:
        k = max_side / max(im.size)
        im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=quality, optimize=True)
    return base64.b64encode(buf.getvalue()).decode(), im.size


def orm_from_rough(path, aux):
    im = Image.open(path).convert('L')
    if max(im.size) > aux:
        k = aux / max(im.size)
        im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS)
    a = np.asarray(im, dtype=np.uint8)
    out = np.zeros((a.shape[0], a.shape[1], 3), dtype=np.uint8)
    out[..., 0] = 255; out[..., 1] = a; out[..., 2] = 0
    buf = io.BytesIO()
    Image.fromarray(out).save(buf, 'JPEG', quality=82, optimize=True)
    return base64.b64encode(buf.getvalue()).decode(), (a.shape[1], a.shape[0])


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    root, name, budget = pathlib.Path(args[0]), args[1], int(args[2])
    albedo_px = int(args[3]) if len(args) > 3 else 512
    aux_px = int(args[4]) if len(args) > 4 else 256
    merge = '--merge' in sys.argv
    gltf_path = next(root.glob('*.gltf'))
    gltf = json.loads(gltf_path.read_text())
    bin_ = (root / gltf['buffers'][0]['uri']).read_bytes()
    src = parts(gltf, bin_, merge)
    per = max(400, budget // max(1, len(src)))
    groups, spans, tris_src = [], [], []
    for gname, pos, nrm, uv, idx in src:
        tris_src.append(len(idx) // 3)
        pos, nrm, uv, idx = decimate(pos, nrm, uv, idx, per)
        lo, hi = pos.min(axis=0), pos.max(axis=0)
        c = (lo + hi) / 2
        span = hi - lo
        k = float(np.max(span)) or 1.0
        pos = (pos - c) / k
        nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
        v, i = encode(pos, nrm, uv, idx)
        groups.append({'name': gname, 'v': v, 'i': i, 'vertices': len(pos), 'tri': len(idx) // 3,
                       'span': [round(float(x), 5) for x in (span / k)]})
        spans.append(span / k)
    tex = {p.name: p for p in root.rglob('*') if p.suffix.lower() in ('.jpg', '.png')}
    diff = next(p for n, p in tex.items() if 'diff' in n or 'albedo' in n or 'Color' in n)
    nor = next((p for n, p in tex.items() if 'nor_gl' in n or 'NormalGL' in n), None)
    arm = next((p for n, p in tex.items() if 'arm' in n), None)
    rough = next((p for n, p in tex.items() if 'rough' in n.lower() and 'arm' not in n), None)
    a, asz = img_bytes(diff, albedo_px, 82)
    n, nsz = img_bytes(nor, aux_px, 84) if nor else (a, asz)
    if arm:
        o, osz = img_bytes(arm, aux_px, 82)
    elif rough:
        o, osz = orm_from_rough(rough, aux_px)
    else:
        o, osz = a, asz
    entry = {
        'source': gltf_path.name, 'sha256': hashlib.sha256(gltf_path.read_bytes()).hexdigest(),
        'tri': sum(g['tri'] for g in groups), 'triSource': sum(tris_src), 'vertices': sum(g['vertices'] for g in groups),
        'groups': groups, 'map_sizes': [list(asz), list(nsz), list(osz)],
        'skins': 0, 'animations': 0, 'alpha': 'OPAQUE', 'occlusion_declared': False,
        'license': 'CC0 (user supplied 2026-12-12 attachment)', 'rough': 1.0, 'metal': 0.0,
        'mime': 'image/jpeg', 'repeat': False, 'maps': [a, n, o],
    }
    text = json.dumps({name: entry}, separators=(',', ':'))
    (root / f'{name}.json').write_text(text)
    print(json.dumps({'name': name, 'groups': len(groups), 'tri': entry['tri'], 'triSource': entry['triSource'],
                      'json_kb': round(len(text) / 1024, 1),
                      'spans': [g['span'] for g in groups][:4]}), flush=True)


main()
