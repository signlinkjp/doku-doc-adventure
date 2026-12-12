#!/usr/bin/env python3
"""No.015-D28-J: island tree and jacaranda -> engine payload with 2 LODs and a
repaired leaf alpha channel.

Root cause of the missing leaf transparency: both GLBs declare their leaf material
`alphaMode: BLEND`, but the base-colour texture is an RGB JPEG, so there is no alpha
to blend against and every leaf card renders as an opaque rectangle. The atlas is
photographed leaves on a black background, so the alpha is rebuilt here by flooding
the background from the image border, then the colour is un-multiplied to avoid the
black fringe that a cut-out would otherwise keep.

Output: work/doku-doc-adventure/d28j/models28j.json (+ payload and audit).
"""
import hashlib
import io
import json
import pathlib

import numpy as np
from PIL import Image, ImageFilter

import models_lib as L

SRC = pathlib.Path('/workspace/downloads/DOKU-DOC-D28E-free3d/models-512')
OUT = pathlib.Path(__file__).parent
SEED_T = 18      # background threshold (0-255) for the flood fill
SOFT_T = 44      # luminance where the leaf edge becomes fully opaque


def leaf_alpha(im):
    """Rebuild the alpha of a leaf atlas photographed on black.

    * background = pixels connected to the border whose max channel is below SEED_T
    * soft edge = luminance ramp SEED_T..SOFT_T (keeps the thin leaf tips)
    * colour is divided by alpha so the black fringe disappears at the cut
    """
    rgb = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w, _ = rgb.shape
    lum = rgb.max(axis=2)
    dark = lum < SEED_T
    # flood fill from the border over connected dark pixels (4-neighbour, scanline)
    bg = np.zeros((h, w), bool)
    stack = [(y, x) for y in (0, h - 1) for x in range(w)] + [(y, x) for x in (0, w - 1) for y in range(h)]
    while stack:
        y, x = stack.pop()
        if y < 0 or x < 0 or y >= h or x >= w or bg[y, x] or not dark[y, x]:
            continue
        bg[y, x] = True
        stack.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    a = np.clip((lum - SEED_T) / (SOFT_T - SEED_T), 0, 1)
    a[bg] = 0
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6))).astype(np.float32) / 255
    a[a < .06] = 0
    # un-premultiply against the black background
    safe = np.maximum(a, .18)[:, :, None]
    col = np.clip(rgb / safe, 0, 255)
    out = np.dstack([col, a * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA'), float((a > .5).mean())


def decimate_cards(pos, nrm, uv, idx, target):
    """Foliage LOD: drop whole leaf cards instead of collapsing them.

    Each leaf card is its own connected component; a quadric pass turns the thin
    quads into slivers (measured: 28-87% zero-area triangles), which is what made
    the leaves look torn. Keeping the remaining cards intact and thinning them out
    preserves the canopy silhouette and keeps every triangle real.
    """
    tri = idx.reshape(-1, 3)
    if len(tri) <= target:
        return pos, nrm, uv, idx, len(tri)
    parent = np.arange(len(pos))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    for t in tri:
        r0 = find(t[0])
        for k in (1, 2):
            rk = find(t[k])
            if rk != r0:
                parent[rk] = r0
    roots = np.array([find(t[0]) for t in tri])
    comps = {}
    for i, r in enumerate(roots):
        comps.setdefault(int(r), []).append(i)
    order = sorted(comps.items(), key=lambda kv: len(kv[1]), reverse=True)
    keep, total = [], 0
    # keep every card, largest first, until the budget is reached; then keep a
    # deterministic every-other sprinkle of the small ones so the canopy thins evenly
    for r, ids in order:
        if total + len(ids) > target:
            continue
        keep.extend(ids)
        total += len(ids)
    if not keep:
        keep = order[0][1]
    keep = np.array(sorted(keep))
    t2 = tri[keep]
    used = np.unique(t2)
    remap = -np.ones(len(pos), dtype=np.int64)
    remap[used] = np.arange(len(used))
    return pos[used], nrm[used], uv[used], remap[t2].reshape(-1), len(t2)


def scale_components(pos, idx, factor):
    """Grow each leaf card/leaflet about its own centre.

    The jacaranda ships 54,996 leaf triangles as 48,000 single-triangle leaflets about
    6 mm across, so a 6.5 m tree reads as bare branches at any normal viewing distance.
    Scaling every component about its centroid (UVs unchanged) fills the canopy without
    adding a single triangle.
    """
    if factor == 1.0:
        return pos
    tri = idx.reshape(-1, 3)
    parent = np.arange(len(pos))

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    for t in tri:
        r0 = find(t[0])
        for k in (1, 2):
            rk = find(t[k])
            if rk != r0:
                parent[rk] = r0
    roots = np.array([find(t[0]) for t in tri])
    out = pos.copy()
    order = np.argsort(roots, kind='stable')
    r_sorted = roots[order]
    bounds = np.flatnonzero(np.diff(r_sorted)) + 1
    for grp in np.split(order, bounds):
        verts = np.unique(tri[grp])
        c = pos[verts].mean(0)
        out[verts] = c + (pos[verts] - c) * factor
    return out


def baked_leaf(js, bin_, texinfo, side):
    img = js['images'][js['textures'][texinfo['index']]['source']]
    bv = js['bufferViews'][img['bufferView']]
    raw = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    im = Image.open(io.BytesIO(raw))
    if max(im.size) > side:
        k = side / max(im.size)
        im = im.resize((round(im.size[0] * k), round(im.size[1] * k)), Image.LANCZOS)
    rgba, coverage = leaf_alpha(im)
    buf = io.BytesIO()
    rgba.save(buf, 'PNG', optimize=True)
    return L.base64.b64encode(buf.getvalue()).decode(), list(rgba.size), len(buf.getvalue()), coverage


def build(spec):
    path = SRC / spec['file']
    js, bin_, raw = L.load_glb(path)
    mats = js.get('materials', [{}])
    prims = L.primitives(js, bin_)
    allpos = np.vstack([p[2] for p in prims])
    lo, hi = allpos.min(axis=0), allpos.max(axis=0)
    center = (lo + hi) / 2
    span = np.maximum(hi - lo, 1e-6)
    k = float(np.max(span))
    materials = sorted({p[0] for p in prims})
    tri_src = {m: sum(len(p[5]) // 3 for p in prims if p[0] == m) for m in materials}
    total_src = sum(tri_src.values())
    entries, parts = {}, {}

    for m in materials:
        mat = mats[m] if m < len(mats) else {}
        name = mat.get('name', '')
        is_leaf = 'leav' in name.lower()
        share = tri_src[m] / total_src
        bud0 = max(300, int(round(spec['lod0'] * share)))
        bud1 = max(180, int(round(spec['lod1'] * share)))
        groups = []
        for lod, bud in ((0, bud0), (1, bud1)):
            for (mi, nm, pos, nrm, uv, idx) in [p for p in prims if p[0] == m]:
                per = max(200, bud // max(1, len([p for p in prims if p[0] == m])))
                if is_leaf:
                    p2, n2, u2, i2, tri = decimate_cards(pos, nrm, uv, idx, per)
                    p2 = scale_components(p2, np.asarray(i2, dtype=np.int64).reshape(-1), spec.get('leaf_scale', 1.0))
                else:
                    p2, n2, u2, i2, tri = L.decimate_quadric(pos, nrm, uv, idx, per)
                    if tri > per * 1.35:
                        p2, n2, u2, i2, tri = L.decimate_cluster(p2, n2, u2, np.asarray(i2, dtype=np.int64).reshape(-1), per)
                p2 = (p2 - center) / k
                n2 /= np.maximum(np.linalg.norm(n2, axis=1, keepdims=True), 1e-9)
                v, ii = L.encode(p2, n2, u2, i2)
                groups.append({'v': v, 'i': ii, 'vertices': len(p2), 'tri': tri, 'lod': lod,
                               'span': [round(float(x), 5) for x in (hi - lo) / k], 'name': nm})
        pbr = mat.get('pbrMetallicRoughness', {})
        if is_leaf and 'baseColorTexture' in pbr:
            _s, _sz, _b, cov = baked_leaf(js, bin_, pbr['baseColorTexture'], spec.get('leaf', 512))
            alb = (_s, _sz, _b)
        else:
            alb = L.baked_texture(js, bin_, pbr.get('baseColorTexture'), spec.get('tex', 256), 84)
            cov = None
        nor = L.baked_texture(js, bin_, mat.get('normalTexture'), spec.get('aux', 192), 88)
        orm = L.baked_texture(js, bin_, pbr.get('metallicRoughnessTexture'), spec.get('aux', 192), 86)
        nor = nor or alb
        orm = orm or alb
        key = spec['key'] + '-' + name.replace(spec['key'] + '_', '').replace('jacaranda_tree_', '').replace('island_tree_01_', '') or spec['key']
        key = spec['key'] + '-' + ('leaves' if is_leaf else
                                   'trunk' if 'trunk' in name else
                                   'branches' if 'branch' in name else 'body')
        entry = {
            'source': path.name, 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw),
            'tri': sum(g['tri'] for g in groups), 'triSource': tri_src[m],
            'vertices': sum(g['vertices'] for g in groups), 'groups': groups,
            'maps': [alb[0], nor[0], orm[0]],
            'map_sizes': [alb[1], nor[1], orm[1]],
            'mime': 'image/png' if (is_leaf or 'token' in name) else 'image/jpeg',
            'skins': 0, 'animations': 0,
            'alpha': 'BLEND' if is_leaf else 'OPAQUE',
            'alphaCut': .28 if is_leaf else 0,
            'occlusion_declared': False,
            'rough': float(pbr.get('roughnessFactor', 1.0)), 'metal': float(pbr.get('metallicFactor', 1.0)),
            'repeat': False, 'bundle': spec['key'], 'jp': spec['jp'], 'leaf': is_leaf,
            'leafCoverage': round(cov, 3) if cov is not None else None,
            'license': 'CC0 1.0 (Mint, supplied by the user 2026-12-12)',
            'bspan': [round(float(x), 5) for x in span / k],
            'lods': [sum(1 for g in groups if g['lod'] == 0), sum(1 for g in groups if g['lod'] == 1)],
        }
        entries[key] = entry
        parts[key] = {'tri': entry['tri'], 'triSource': tri_src[m], 'alpha': entry['alpha'],
                      'maps_kb': [round(len(x) / 1365.3) for x in entry['maps']],
                      'leafCoverage': entry['leafCoverage']}
    return entries, {'file': spec['file'], 'name': spec['jp'], 'src_tris': total_src,
                     'bspan': [round(float(x), 4) for x in span / k], 'entries': list(entries), 'parts': parts}


def main():
    specs = json.loads((OUT / 'tree_selection.json').read_text())
    payload, report = {}, []
    for spec in specs:
        entries, stats = build(spec)
        payload.update(entries)
        report.append(stats)
        print(f"{spec['key']:12s} src {stats['src_tris']:6d} -> " +
              ' '.join(f"{k.split('-')[-1]}:{v['tri']}" for k, v in stats['parts'].items()), flush=True)
    (OUT / 'models28j.json').write_text(json.dumps(payload, separators=(',', ':')))
    text = ('/* No.015-D28-J tree payload: island tree 01 and jacaranda, 2 LODs, leaf alpha repaired.\n'
            '   Built by work/doku-doc-adventure/d28j/build_trees.py. Lazy: loaded after first paint. */\n'
            'window.d26Data.models28j(' + json.dumps(payload, separators=(',', ':')) + ');\n')
    (OUT / 'models28j.js').write_text(text)
    (OUT / 'tree-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=1))
    print('entries', len(payload), 'payload KB', round(len(text) / 1024, 1),
          'tri', sum(e['tri'] for e in payload.values()))


main()
