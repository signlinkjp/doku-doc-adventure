#!/usr/bin/env python3
"""D29-C: integrate 21 more CC0 GLB models (models29c.js) into the world renderer.

- loads data/models29c.js right after the D28-F payload
- adds catalogue entries (coral, reef fish, venomous fish, land plants, fungi)
- extends the sea plan with reef/sand/swim placements so the new models actually draw
- raises the residency cap and the per-frame bundle budget by a small, fixed amount
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEBS = [os.path.join(ROOT, 'releases', 'no015-d27-c', p, 'web')
        for p in ('development', 'japan')] + [
    os.path.join(ROOT, 'releases', 'no015-d27-c', 'japan', 'ios', 'DokuDoc', 'Web')]

LOADER_OLD = "  s.onload = () => { D28F_LOADED = Date.now(); bound = null; };"
LOADER_NEW = ("  s.onload = () => { D28F_LOADED = Date.now(); bound = null; setTimeout(d29cLoad, 1400); };")

HOOK_OLD = "window.addEventListener('load', () => d28fWaitForQuiet());"
HOOK_NEW = ("window.addEventListener('load', () => d28fWaitForQuiet());\n"
            "/* No.015-D29-C: second CC0 payload (21 models). Same lazy, quiet-moment loading, and it\n"
            "   only adds scenery bundles, so a missing file leaves the D29-B world unchanged. */\n"
            "let D29C_LOADED = 0, D29C_TRIES = 0;\n"
            "function d29cLoad() {\n"
            "  if (D29C_LOADED || !D28F_LOADED) return;\n"
            "  const s = document.createElement('script'); s.src = 'data/models29c.js'; s.async = false;\n"
            "  s.onload = () => { D29C_LOADED = Date.now(); bound = null; };\n"
            "  s.onerror = () => { if (++D29C_TRIES < 4) setTimeout(d29cLoad, 2600); };\n"
            "  document.body.appendChild(s);\n"
            "}\n"
            "window.d29cStatus = () => ({loaded: !!D29C_LOADED, tries: D29C_TRIES,\n"
            "  bundles: typeof scanData015D4 === 'undefined' ? 0 : Object.keys(scanData015D4).filter(k => k.startsWith('d28f-') && D29C_BUNDLES.includes(k.slice(5))).length,\n"
            "  draws: Object.fromEntries(Object.entries(d28fDraws).filter(([k]) => D29C_BUNDLES.includes(k))),\n"
            "  tris: Object.fromEntries(Object.entries(d28fTris).filter(([k]) => D29C_BUNDLES.includes(k)))});\n"
            "const D29C_BUNDLES = ['stonefish','lionfish','blueRingOcto','coneShell','stingray','seaKrait','kingCobra','giantHornet','blackWidow','lilyValley','foxglove','elephantEar','flyAgaric','moonJelly','porcupinefish','morayEel','seaFan','treeFern','oysterMushroom','mossyBoulder','monarch'];")

SPEC_OLD = "  anemone:     {parts: ['anemone'],     zones: ['sea', 'reef'],                 h: [.30, .55], floor: 'reef', near: 7, far: 15, max: 2, weight: 2, motion: 1}\n};"
SPEC_NEW = """  anemone:     {parts: ['anemone'],     zones: ['sea', 'reef'],                 h: [.30, .55], floor: 'reef', near: 7,  far: 15, max: 2, weight: 2, motion: 1},
  /* D29-C: 21 additional CC0 models. Sea entries use the reef/sand/swim floors; land
     entries join the existing weighted land plan. Sizes stay inside the D29-B view ranges. */
  stonefish:     {parts: ['stonefish'],     zones: ['sea', 'reef'],        h: [.32, .50], floor: 'reef', near: 8,  far: 16, max: 2, weight: 3},
  lionfish:      {parts: ['lionfish'],      zones: ['sea', 'reef'],        h: [.45, .68], floor: 'swim', near: 9,  far: 18, max: 2, weight: 3, swim: .35},
  blueRingOcto:  {parts: ['blueRingOcto'],  zones: ['sea', 'reef'],        h: [.16, .26], floor: 'reef', near: 6,  far: 12, max: 2, weight: 2, motion: 1},
  coneShell:     {parts: ['coneShell'],     zones: ['sea', 'beach'],       h: [.10, .18], floor: 'sand', near: 5,  far: 10, max: 3, weight: 3},
  stingray:      {parts: ['stingray'],      zones: ['sea'],                h: [.55, .85], floor: 'sand', near: 10, far: 20, max: 1, weight: 2, swim: .7},
  seaKrait:      {parts: ['seaKrait'],      zones: ['sea', 'reef'],        h: [.85, 1.15], floor: 'swim', near: 10, far: 20, max: 1, weight: 2, swim: .8},
  moonJelly:     {parts: ['moonJelly'],     zones: ['sea', 'reef'],        h: [.35, .60], floor: 'float', near: 9, far: 19, max: 2, weight: 2, alpha: .8, motion: 2},
  porcupinefish: {parts: ['porcupinefish'], zones: ['sea', 'reef'],        h: [.35, .55], floor: 'swim', near: 8,  far: 16, max: 2, weight: 2, swim: .5},
  morayEel:      {parts: ['morayEel'],      zones: ['sea', 'reef'],        h: [.45, .75], floor: 'reef', near: 8,  far: 16, max: 2, weight: 2, motion: 4},
  seaFan:        {parts: ['seaFan'],        zones: ['sea', 'reef'],        h: [.45, .80], floor: 'reef', near: 10, far: 22, max: 3, weight: 3, motion: 1},
  treeFern:      {parts: ['treeFern'],      zones: ['forest', 'asia_southeast'], h: [1.10, 1.70], floor: 'land', near: 10, far: 24, max: 2, weight: 2},
  elephantEar:   {parts: ['elephantEar'],   zones: ['forest', 'asia_southeast', 'town'], h: [.55, .90], floor: 'land', near: 7, far: 16, max: 2, weight: 2, wet: 5},
  lilyValley:    {parts: ['lilyValley'],    zones: ['forest', 'mainland', 'town'], h: [.22, .38], floor: 'land', near: 6, far: 13, max: 2, weight: 2},
  foxglove:      {parts: ['foxglove'],      zones: ['mainland', 'town'],   h: [.50, .80], floor: 'land', near: 7, far: 15, max: 2, weight: 2},
  flyAgaric:     {parts: ['flyAgaric'],     zones: ['forest', 'mainland'], h: [.18, .32], floor: 'land', near: 5, far: 11, max: 2, weight: 2},
  oysterMushroom:{parts: ['oysterMushroom'],zones: ['forest'],              h: [.12, .22], floor: 'land', near: 5, far: 10, max: 2, weight: 2, deadwood: 3.4},
  mossyBoulder:  {parts: ['mossyBoulder'],  zones: ['forest', 'town', 'beach'], h: [.35, .60], floor: 'land', near: 8, far: 18, max: 2, weight: 2},
  blackWidow:    {parts: ['blackWidow'],    zones: ['forest', 'town'],     h: [.07, .12], floor: 'land', near: 4, far: 8,  max: 1, weight: 1},
  giantHornet:   {parts: ['giantHornet'],   zones: ['forest', 'mainland', 'asia_east'], h: [.10, .16], floor: 'land', near: 5, far: 10, max: 1, weight: 1, motion: 6},
  monarch:       {parts: ['monarch'],       zones: ['forest', 'town'],     h: [.10, .16], floor: 'land', near: 5, far: 10, max: 1, weight: 1, motion: 6},
  kingCobra:     {parts: ['kingCobra'],     zones: ['asia_southeast', 'asia_east'], h: [.70, 1.00], floor: 'land', near: 8, far: 16, max: 1, weight: 2, motion: 7}
};"""
SPEC_OLD = SPEC_OLD.replace('\n', '\n')

SEA_OLD = "  // keep every sea placement inside the playable field"
SEA_NEW = """  /* D29-C: reef life and sand residents around the existing obstacles. Each bundle is
     distance-capped by D28F_SPEC.max, so density rises without an unbounded draw count. */
  for (const o of obs) {
    const seed = Math.round(o.x * 17 + o.z * 31);
    const put = (key, r, ang, h, floor) => {
      const s = D28F_SPEC[key], x = o.x + Math.cos(ang) * r, z = o.z + Math.sin(ang) * r;
      list.push({bundle: key, x, z, h, a: ang + 1.2, near: s.near, far: s.far, max: s.max, floor,
        motion: s.motion || 0, alpha: s.alpha || 1, swim: s.swim || 0, phase: (seed % 628) / 100});
    };
    put('seaFan', 4.6 + (seed % 3) * .5, seed * .23, .55 + (seed % 4) * .06, 'reef');
    put('stonefish', 2.1, seed * .41 + 1.1, .36, 'reef');
    put('blueRingOcto', 1.7, seed * .53, .2, 'reef');
    put('lionfish', 3.4, seed * .37 + 2.4, .52, 'swim');
    if (seed % 2) put('morayEel', 3.9, seed * .61 + .8, .58, 'reef');
    if (seed % 3 === 0) put('coneShell', 1.9, seed * .71 + 2.0, .14, 'sand');
  }
  for (let ix = 0; ix < 9; ix++) for (let iz = 0; iz < 9; iz++) {
    const seed = ix * 7331 + iz * 3571 + 29, E2 = fieldSizeD26(zone) - 4;
    const x = Math.min(E2, 5 + ix * (E2 - 6) / 9 + rnd013(seed) * 3.5), z = Math.min(E2, 5 + iz * (E2 - 6) / 9 + rnd013(seed + 3) * 3.5);
    const pick = (seed * 7 + zone.length) % 17;
    if (pick === 0) list.push({bundle: 'stingray', x, z, h: .62, a: rnd013(seed) * 6.283, near: 10, far: 20, max: 1, floor: 'sand', motion: 0, alpha: 1, swim: .7, phase: rnd013(seed + 5) * 6.283});
    else if (pick === 1) list.push({bundle: 'seaKrait', x, z, h: .95, a: rnd013(seed + 1) * 6.283, near: 10, far: 20, max: 1, floor: 'swim', motion: 0, alpha: 1, swim: .8, phase: rnd013(seed + 9) * 6.283});
    else if (pick === 2) list.push({bundle: 'moonJelly', x, z, h: .42, a: rnd013(seed + 2) * 6.283, near: 9, far: 19, max: 2, floor: 'float', motion: 2, alpha: .8, phase: rnd013(seed + 11) * 6.283});
    else if (pick === 3) list.push({bundle: 'porcupinefish', x, z, h: .42, a: rnd013(seed + 4) * 6.283, near: 8, far: 16, max: 2, floor: 'swim', motion: 0, alpha: 1, swim: .5, phase: rnd013(seed + 13) * 6.283});
  }
  // keep every sea placement inside the playable field"""

CAP_OLD = "function d28fCap(){return S.quality==='low'?0:S.quality==='high'?9:5}"
CAP_NEW = "function d28fCap(){return S.quality==='low'?0:S.quality==='high'?14:8}"

SEL_OLD = ".filter(([b])=>b!=='barracuda').slice(0,S.quality==='high'?6:4);"
SEL_NEW = ".filter(([b])=>b!=='barracuda').slice(0,S.quality==='high'?9:6);"

for web in WEBS:
    path = os.path.join(web, 'app', 'render.js')
    s = open(path, encoding='utf-8').read()
    if 'D29C_BUNDLES' in s:
        print('already patched', web)
        continue
    for old, new, label in ((LOADER_OLD, LOADER_NEW, 'loader'), (HOOK_OLD, HOOK_NEW, 'hook'),
                            (SPEC_OLD, SPEC_NEW, 'spec'), (SEA_OLD, SEA_NEW, 'sea plan'),
                            (CAP_OLD, CAP_NEW, 'cap'), (SEL_OLD, SEL_NEW, 'selection')):
        assert s.count(old) == 1, (web, label, s.count(old))
        s = s.replace(old, new)
    open(path, 'w', encoding='utf-8').write(s)
    print('patched', web)
