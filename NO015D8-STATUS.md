# No.015-D8 — nature assets and performance optimization

Baseline D7 archive SHA256 e070264c77dffcd8a71834729bc64cde700eda77acebf50eb047add008b45ab5. D7 Web/iOS baseline SHA256 3ca7bb57a78f7a77bb714ca245b55be827f009389d644f4aae1685a356804383. New Web/iOS SHA256 a7ebd9ad09dad92218bb61a9b19b395233b92bf81dc63787a7829d713820f359; identical. Local source ZIP only; no GitHub push, signing, native build, TestFlight, or paid service.

## Changes
13 existing CC0 source GLBs converted reproducibly, 3740 source triangles, hashes checked against prior ledger (not a new license audit). 30 of original 52 wired in, plus 3 supplied wildlife models maintained. Existing decor loop mistakenly referenced global dist instead of destructuring candidate distance; repaired, enabling actual near decoration. 13/13 direct scene submission, 13/13 observed at sampled normal field locations (32 samples), names: bushDetail, flowerMix, grassLarge, mossRock2, palmIsland, palmLong, palmShort, plant2, plant4, plant5, rockLargeA, rockLargeC, treeTall. Not real local plant scans, educational identification-grade models, or new animal GLB. Water shader uses approximate wave normal/crest highlights; Habu uses procedural scale-like surface shading, not species-validated geometry. Existing collision/lessons/save/workflows unchanged.

## Performance
Conservative bounding sphere frustum test skips regular meshes outside all 6 planes; buffers allocated on first use; CPU vertex data retained for Canvas fallback. Diagnostics performanceStatus8() includes submitted geometry buffer counts, upload bytes (excludes scan geometry/textures and driver overhead), culled draw/triangle counts and last CPU submission duration. No claim of actual iPhone GPU time or memory/thermal reduction.
Final fixed time/camera comparison on Chromium ANGLE SwiftShader, culling off vs on in same D8 code. Nine representative scenes all identical pixel hashes. Draws 3506 -> 2543 (27.5%); triangles 288386 -> 236084 (18.1%). Not a D7 vs D8 FPS benchmark. Earlier provisional 3506 -> 2550 was before decor distance fix and superseded.

## QA
Final representative scene/render test 59/59, optimization/13 direct asset test 43/43. Observation 38, movement 16, fullscreen 46, locales/save 55 passed on D8 before final one-line decor distance fix; not rerun after that fix. Node D8 reproducibility and JS syntax passed after fix. D3/D4 deterministic and D2 geometry passed during D8 before last fix. No exhaustive map traversal, no hardware FPS, real memory, battery, native compilation or medical accuracy review.

## Reproduce
node web/test_assets015d8.cjs
xvfb-run -a python web/test_full_render_d8.py . --out evidence-d8-recheck
xvfb-run -a python web/test_d8.py evidence-d8-opt-recheck
xvfb-run -a python web/test_asset_placement015d8.py placement-recheck.json
On real iPhone use Xcode Instruments and Safari Web Inspector with performanceStatus8() alongside physical GPU, memory, thermal, battery observations. Do not equate CPU submission milliseconds with GPU time.
