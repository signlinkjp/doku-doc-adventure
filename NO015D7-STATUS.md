# No.015-D7 — observation camera, environmental detail and natural effects

Baseline: DOKU-DOC-No015-D6B-full-source.zip, SHA256 d5d9576d4b1a0c025af98d5536a6fbe837e676c34e36af41a739a64da1daeb0c. Original Web/iOS SHA256 5c78e324e9618289bb322164b4ebaf74e6089de243b28595213192dbe2d83e3c. New Web/iOS SHA256 3ca7bb57a78f7a77bb714ca245b55be827f009389d644f4aae1685a356804383. Local integration only, no GitHub push, CI, native build or TestFlight submission in D7. Workflow and Xcode project unchanged. No paid service used.

## Implemented
- Independent WebGL PBR observation camera for existing supplied GLBs octo, stone and jelly. Uses original D6-B packed geometry, maps and vertex motions; displays in existing modal without changing exploration coordinates. Horizontal and vertical drag, zoom in/out, reset, mouse wheel; screen-aspect camera fitting. Loads one preview model, deletes preview GPU mesh and texture resources after closing or switching, falls back to old schematic Canvas model for other species or rendering failure. Existing 3D model marker and rotation API retained.
- Access from observation during exploration, observed entries in book, unlocked museum list and nearby exhibit in museum. Museum observation does not award RP. New controls JA/EN, other languages use English fallback. Existing 69 lessons/40 locale system retained, no medical content, progression or save schema modifications.
- Jelly semi-transparent approximation: alpha blending, Fresnel-like rim color, back-face culling and depth-write restoration; not transmission/refraction or physically accurate transparent tissue. Existing animation approximation retained.
- Near Okinawa forest trees: original procedural 3-group 3,024-triangle branch/foliage mesh with tapered branches and 552 folded leaves per tree, bark variation, wind deformation; max 6 near detailed trees high / 3 auto / 0 low; existing trees and collision geometry remain beyond limit. Town near-house trims, wood-like window bars and overhang; animated water-color variation on existing river/beach surface mesh; slightly longer underwater fog distance. These are stylized approximations, not photogrammetric Okinawa or true shadow maps. No new external models or textures acquired.

## Final verified tests (software GPU, Chromium/ANGLE SwiftShader)
- test_full_render_d6b.py: 59/59 representative field, museum, original textures, exact drawn wildlife and coral IDs, quality budget, page/GL errors.
- test_d7.py: 38/38 inspection routes, actual PBR draws, redraw and nonblank screenshots, orbit, zoom/reset, buffer release, museum no RP, schematic fallback, portrait, main context GL valid. Initial fixed wait redraw assertions were too short on software GPU; final test uses observed draw counter wait.
- test_wide015.py: 16/16; test_fullscreen012.py: 46/46; test_locales008_012.py: 55/55 (includes mocked storage). Total 214 checks across suites, overlapping checks possible.
- D1 static contract, D2 11 groups/48 snake poses, D3 deterministic conversion 9, D4 3 also pass.
- Screenshots are actual software WebGL images, not concept art. Full fields sampled at representative points, not exhaustive world traversal. Museum 16 exhibits fixture, no complete visual validation of all 69. Test fixture suppresses contact training overlay only in test, not in product.

## Outstanding
Real-device iPhone GPU/FPS/memory/thermal measurements and native build not available. Current trees/city still stylized, not photorealistic; animal assets not scientific species-verified. Jelly uses approximate alpha, no optical refraction. Source is local only; GitHub sync, Safari hosted URL, TestFlight pending. Clinical content review remains required before release.

## Reproduce
`xvfb-run -a python web/test_full_render_d6b.py . --out evidence-recheck`
`xvfb-run -a python web/test_d7.py evidence-observe-recheck`
See evidence-d7 for logs, JSON, screenshots and comparison sheets. Previous D6-B source ZIP remains the rollback baseline.
