#!/usr/bin/env python3
"""No.015-D27-C: habitat catalogue + fictional substrate geometry.

Reads the D27-B catalogue (100 lessons) and writes `data/habitat-d27c.js`:
  HAB27C  final per-species habitat tags (the 32 D27-B candidates are resolved)
  GEO27C  deterministic, zone-local substrate geometry used by the scenery,
          the placement routine and the tests (no runtime randomness).

Usage: python3 build_habitat_d27c.py <release_dir>
"""
import json
import math
import pathlib
import sys

RELEASE = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else
                       'releases/no015-d27-c')

# habitat tag vocabulary
# land : forest deep_forest grass garden street deadwood riverbank wetland rock
# beach: sand dune shallow_water rock_pool deadwood
# sea  : reef reef_garden sandy_bottom shallow_water
FINAL = {
    # ---------------- forest (6) ----------------
    'habu': (['forest', 'grass'], '林縁の草むら・水辺'),
    'hime': (['forest', 'grass'], '林床の落ち葉・草むら'),
    'taiwan': (['forest', 'grass'], '林縁の草むら'),
    'alocasia': (['riverbank', 'forest'], '湿った林床・沢沿い'),
    'ok_canetoad': (['grass', 'wetland', 'riverbank'], '草地・水辺'),
    # ---------------- sea (19) ----------------
    'star': (['reef', 'reef_garden'], 'サンゴ礁の礁池〜礁斜面'),
    'octo': (['reef', 'reef_garden', 'sandy_bottom'], 'サンゴ礁の隙間・砂底'),
    'lion': (['reef', 'reef_garden'], 'サンゴ礁の岩陰'),
    'urchin': (['reef', 'reef_garden'], 'サンゴ礁の岩の隙間'),
    'onioko': (['sandy_bottom', 'reef'], '砂底・岩礁の陰'),
    'firecoral': (['reef', 'reef_garden'], 'サンゴ礁の浅所（枝状群体）'),
    'hydroid': (['reef', 'reef_garden'], 'サンゴ礁の岩面'),
    'iramo': (['reef', 'sandy_bottom'], '礁池の砂底〜岩礁'),
    'jelly': (['shallow_water', 'sandy_bottom'], '浅い海・砂浜近く'),
    'stone': (['sandy_bottom', 'reef'], '砂底に潜む'),
    'catfish': (['sandy_bottom', 'reef'], '砂底・岩陰'),
    'worm': (['sandy_bottom'], '砂泥底'),
    'hanabusa': (['sandy_bottom', 'reef', 'shallow_water'], '砂底に埋没'),
    'smallstone': (['sandy_bottom'], '砂底'),
    'cone': (['reef', 'sandy_bottom', 'shallow_water'], '礁池の砂底〜転石'),
    'seasnake': (['reef', 'sandy_bottom', 'shallow_water'], '礁池・砂底'),
    'anemone': (['reef', 'reef_garden', 'shallow_water'], '礁池の岩に固着'),
    'flowerurchin': (['reef', 'reef_garden'], 'サンゴ礁の岩の隙間'),
    'anemone2': (['reef', 'reef_garden'], 'サンゴ礁の岩に固着'),
    # ---------------- beach (8) ----------------
    'physalia': (['sand', 'shallow_water', 'dune'], '打ち上げられた砂浜・汀線'),
    'velella': (['sand', 'dune'], '砂浜の打ち上げ帯'),
    'lyngbya': (['rock_pool', 'shallow_water', 'sand'], '潮だまり・浅瀬の岩面'),
    # ---------------- mainland (59) ----------------
    'flower': (['garden', 'grass'], '庭・畑の植栽'),
    'gloriosa': (['garden'], '庭の植栽（つる性）'),
    'colchicum': (['garden'], '庭の植栽'),
    'veratrum': (['grass', 'wetland'], '山地の湿った草地'),
    'mush2': (['deadwood', 'forest'], 'ブナ林の倒木・枯れ木'),
    'mush3': (['forest'], '広葉樹林の林床'),
    'omphalotus': (['forest', 'deadwood'], '広葉樹林の切株・根元'),
    'amanita': (['forest'], '林床（外生菌根）'),
    'kaentake': (['forest'], 'ナラ類の枯れ木・根元'),
    'jp_flyagaric': (['forest'], '林床（カバノキ科など）'),
    'jp_pantherina': (['forest'], '林床'),
    'jp_hypholoma': (['deadwood', 'forest'], '倒木・切株に束生'),
    'jp_pleurocybella': (['deadwood'], 'スギの枯れ木'),
    'jp_dokusasako': (['forest', 'grass'], '竹林・雑木林の落ち葉'),
    'd17_entoloma': (['forest'], '林床'),
    'd17_verna': (['forest'], '林床（外生菌根）'),
    'd17_tamago': (['forest'], '林床'),
    'd17_boletus': (['forest'], '林床（外生菌根）'),
    'd17_russula': (['forest'], '林床（外生菌根）'),
    'd17_scleroderma': (['forest', 'grass'], '林縁の裸地・砂地'),
    'd17_tricholoma': (['forest', 'grass'], '林床・草地'),
    'd17_clitocybe': (['forest', 'grass'], '林床・草地（菌輪）'),
    'd17_psilocybe': (['deadwood', 'grass'], '腐朽した木片・草地'),
    'd17_galerina': (['deadwood', 'forest'], 'コケ・腐朽木'),
    'snowflake': (['garden'], '庭の植栽（球根）'),
    'datura': (['garden', 'street'], '庭・空地の雑草'),
    'lycoris': (['garden', 'riverbank'], '土手・あぜ道'),
    'jp_digitalis': (['garden'], '庭の植栽'),
    'jp_oleander': (['garden', 'street'], '庭木・街路樹'),
    'jp_lilyvalley': (['garden'], '庭の植栽'),
    'd17_hydrangea': (['garden'], '庭の植栽'),
    'd17_amacha': (['garden'], '庭の植栽'),
    'd17_gelsemium': (['garden'], '庭の植栽（つる性）'),
    'd17_rhododendron': (['garden', 'forest'], '庭木・山地の林縁'),
    'd17_zephyranthes': (['garden', 'grass'], '庭・道ばた'),
    'd17_brugmansia': (['garden'], '庭の植栽（低木）'),
    'aconite': (['forest', 'grass'], '山地の林縁・草原'),
    'pokeweed': (['street', 'garden'], '空き地・道ばた'),
    'jp_scopolia': (['forest'], '林内の湿った斜面'),
    'd17_arisaema': (['forest', 'grass'], '林床'),
    'd17_conium': (['grass', 'riverbank', 'wetland'], '草地・水辺'),
    'waterhemlock': (['wetland', 'riverbank'], '湿地・水辺'),
    'd17_symplocarpus': (['wetland'], '湿原・湿地'),
    'jp_mamushi': (['forest', 'grass', 'riverbank', 'wetland'], '草むら・水辺'),
    'jp_yamakagashi': (['riverbank', 'wetland', 'grass'], '水辺・湿地'),
    'd17_centipede': (['deadwood', 'rock'], '落ち葉・石の下'),
    'd17_hornet': (['forest', 'deadwood'], '樹洞・枯れ木'),
    'd17_redback': (['street', 'garden', 'rock'], '石垣・物陰'),
    'd17_brownwidow': (['street', 'garden', 'rock'], '物陰・石垣'),
}


def district_centres(extent):
    span = max(24, extent - 24)
    n = max(1, round(span / 32))
    step = span / n
    out = []
    for i in range(n + 1):
        for j in range(n + 1):
            x, z = 12 + i * step, 12 + j * step
            if math.hypot(x - 5, z - 7) < 22:
                continue
            out.append((round(x, 2), round(z, 2)))
    return out


def poly_len(pts):
    return sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])
               for i in range(len(pts) - 1))


# --- streams: east-west in the corridor between two district rows, then a bend
# north into a marsh pond. Kept >= 7 m from every field building.
STREAMS = {
    'forest': {'w': 1.55, 'pts': [[150, 28.6], [138, 30.4], [126, 27.9], [114, 30.2],
                                  [102, 28.1], [90, 30.5], [78, 28.2], [66, 30.1],
                                  [54, 28.4], [44, 30.0], [34, 29.0], [28.0, 34.0],
                                  [27.4, 44.0], [30.0, 52.0]]},
    'mainland': {'w': 1.75, 'pts': [[226, 27.6], [210, 30.0], [194, 27.8], [178, 30.2],
                                    [162, 28.0], [146, 30.3], [130, 27.9], [114, 30.1],
                                    [98, 28.0], [82, 30.2], [66, 27.8], [52, 30.0],
                                    [42, 28.6], [33, 33.0], [30.5, 44.0], [33.0, 56.0]]},
}
PONDS = {
    'forest': {'x': 38.0, 'z': 64.0, 'r': 7.2},
    'mainland': {'x': 34.0, 'z': 68.0, 'r': 8.6},
}
# marsh ring around each pond (wetland substrate, no open water)
MARSH = {z: {'x': p['x'], 'z': p['z'], 'r': p['r'] + 6.0} for z, p in PONDS.items()}

# rocky shore / tide pools on the beach: pools sit just inland of the waterline
POOLS = [
    {'x': 26, 'z': 4.6, 'r': 1.9}, {'x': 27.6, 'z': 6.2, 'r': 1.3},
    {'x': 58, 'z': 4.9, 'r': 2.2}, {'x': 60.4, 'z': 6.8, 'r': 1.2},
    {'x': 96, 'z': 4.4, 'r': 1.7}, {'x': 132, 'z': 5.1, 'r': 2.1},
    {'x': 133.6, 'z': 7.4, 'r': 1.2}, {'x': 150, 'z': 4.5, 'r': 1.6},
]
ROCKS_BEACH = [
    {'x': 25.0, 'z': 6.6, 's': 1.5, 'a': 0.4}, {'x': 29.0, 'z': 4.2, 's': 1.1, 'a': 1.2},
    {'x': 57.0, 'z': 6.4, 's': 1.7, 'a': 0.9}, {'x': 61.0, 'z': 4.6, 's': 1.0, 'a': 2.1},
    {'x': 95.0, 'z': 6.2, 's': 1.4, 'a': 0.2}, {'x': 131.0, 'z': 6.6, 's': 1.8, 'a': 1.6},
    {'x': 135.0, 'z': 4.4, 's': 1.1, 'a': 0.7}, {'x': 149.0, 'z': 6.8, 's': 1.3, 'a': 2.6},
]
DUNES = [
    {'x': 70, 'z': 9.4, 'r': 6.0, 'a': 0.34}, {'x': 108, 'z': 8.6, 'r': 5.2, 'a': 0.28},
    {'x': 140, 'z': 10.4, 'r': 5.6, 'a': 0.31}, {'x': 40, 'z': 9.0, 'r': 4.6, 'a': 0.24},
]

# fallen logs / deadwood: cell-centre band, filtered at runtime against props,
# buildings and lesson sites.
LOGS = {
    'forest': [[30, 78, .5], [40, 102, 1.1], [26, 120, 2.3], [58, 46, .2], [64, 84, 1.7],
               [96, 38, 2.8], [104, 74, .9], [122, 56, 1.9], [136, 96, .3], [112, 118, 2.5],
               [70, 136, 1.4], [46, 60, 2.0]],
    'mainland': [[27, 44, .4], [46, 76, 1.3], [62, 52, 2.4], [78, 96, .8], [96, 62, 1.9],
                 [112, 108, .2], [128, 74, 1.1], [146, 118, 2.6], [162, 84, .6],
                 [180, 132, 1.6], [196, 96, 2.2], [212, 148, .9], [118, 168, 1.5],
                 [74, 148, 2.7], [52, 122, .3], [168, 58, 2.0]],
    'town': [[30, 96, .7], [118, 34, 2.1], [86, 136, 1.2]],
    'beach': [[29, 17.2, .9], [63, 16.6, 2.2], [97, 17.8, 1.5], [131, 16.4, .4]],
}

# gentle relief: (x, z, radius, amplitude). Flattened at camp and on the trail.
RELIEF = {
    'forest': [[36, 76, 20, .40], [74, 106, 24, .55], [108, 42, 20, .38],
               [126, 92, 26, .60], [58, 138, 18, .34], [96, 140, 22, .44]],
    'mainland': [[44, 60, 26, .46], [84, 120, 30, .62], [120, 52, 24, .40],
                 [150, 150, 28, .68], [188, 84, 26, .50], [210, 168, 24, .42],
                 [96, 186, 22, .38]],
    'town': [[52, 52, 16, .16], [112, 104, 18, .18]],
    'beach': [],
}
for d in DUNES:
    RELIEF['beach'].append([d['x'], d['z'], d['r'], d['a']])

# coral reef gardens: richer clusters around existing coral rocks (Ocean.obstacles)
REEF_GARDEN = {
    'cluster': 5.0,     # radius of a reef garden
    'fan': 9,           # maximum decorative coral items per garden
}


def main():
    web = RELEASE / 'japan' / 'web'
    src = (web / 'data/habitat-d27b.js').read_text(encoding='utf-8')
    start = src.index('Object.freeze(') + len('Object.freeze(')
    depth, i = 0, start
    while True:
        c = src[i]
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                break
        i += 1
    base = json.loads(src[start:i + 1])
    assert len(base) == 100

    cats = {}
    missing = []
    for lid, rec in base.items():
        if rec['mode'] == 'exhibit':
            continue
        if lid not in FINAL:
            missing.append(lid)
            continue
        tags, label = FINAL[lid]
        cats[lid] = {'habitats': tags, 'label': label,
                     'status': 'reviewed',
                     'basis': 'D27C: 公開されている生態・生育環境の一般記載による区分（専門家監修なし）'}
    assert not missing, missing
    extra = [k for k in FINAL if k not in base]
    assert not extra, extra

    geo = {
        'streams': STREAMS,
        'ponds': PONDS,
        'marsh': MARSH,
        'pools': POOLS,
        'rocksBeach': ROCKS_BEACH,
        'dunes': DUNES,
        'logs': LOGS,
        'relief': RELIEF,
        'reef': REEF_GARDEN,
        'districtCentres': {z: district_centres(e) for z, e in
                            [('forest', 160), ('mainland', 240), ('town', 160), ('beach', 160)]},
    }
    out = ['/* No.015-D27-C: habitat catalogue + fictional substrate geometry.',
           '   Generated by patches/no015-d27c/build_habitat_d27c.py — do not edit by hand. */',
           'const HAB27C=' + json.dumps(cats, ensure_ascii=False, separators=(',', ':')) + ';',
           'const GEO27C=' + json.dumps(geo, ensure_ascii=False, separators=(',', ':')) + ';']
    text = '\n'.join(out) + '\n'
    (web / 'data/habitat-d27c.js').write_text(text, encoding='utf-8')
    print('wrote', (web / 'data/habitat-d27c.js'), len(text), 'bytes')
    print('resolved', len(cats), 'wild species; exhibits', 100 - len(cats))
    print('stream lengths', {z: round(poly_len(v['pts']), 1) for z, v in STREAMS.items()})
    for z, pts in {z: v['pts'] for z, v in STREAMS.items()}.items():
        d = min(math.hypot(cx - px, cz - pz) for cx, cz in district_centres(160 if z == 'forest' else 240)
                for px, pz in pts)
        print(' ', z, 'min stream→centre distance', round(d, 1))


if __name__ == '__main__':
    main()
