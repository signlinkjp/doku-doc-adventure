# DOKU DOC ADVENTURE!! v0.7.0 / No.007

## Base and scope
- Base: DOKU-DOC-ADVENTURE-v0.6.0-No006-source.zip. Byte-identical backup: DOKU-DOC-No007-checkpoint.zip. See CHECKPOINT-SHA256.txt.
- Landscape preferred, portrait supported. Responsive CSS, landscape 3-column layout with movement on left, viewport center, action buttons on right, navigation below. Japanese/English rotate hint; existing 40 locale selectors remain. Compact landscape supports >=600px wide and >=320px high, smaller viewports use flowing layout. Actions can scroll on especially short screens or long localized labels. Portrait is scrollable. Safe-area padding included. No browser orientation lock; physical rotation requires device orientation lock off. Native iOS supported-orientations configuration is not yet implemented.
- Resize clears movement input and refreshes canvas; rotation retains active area, depth, and progress. Modal scrollable, sticky close header, minimum touch target height 44 CSS pixels for primary controls (direction keys 42px wide in compact landscape).
- Deterministic terrain prop layouts for Okinawa forest, mainland forest, town and beach; tropical trees, palms, conifers, rock, houses, clinic and lab facades, roads and paths. Existing five exploration regions, 12x12 game units each, and all 30 lesson IDs preserved. Buildings are exterior props, not interiors. Clinic and lab are visual landmarks, existing doctor/rescue flows unchanged. 2D and 3D layouts share obstacle geometry; minimap marks props. Axis-separated movement collision with slide and escape from an overlapping old save. Spawn, lessons and supply positions protected; quarter-unit grid reachability checked. Nearby prop culling only, not full chunk streaming. Procedural landscape, not realistic Okinawa architecture or scientifically accurate botany.
- Existing 3 GLB-derived meshes retained. Direct retry to raw.githubusercontent.com failed with DNS resolution error; no new third-party assets acquired. All new geometry original procedural models. No paid services, GitHub Actions, hosting, purchases or Apple submission.
- No new medical instruction, no new lessons. No changes to collection, rewards, existing Free/Pro boundaries, localizations or co-op planned-only status.

## Verification
- Node syntax check passed. Chromium browser tests use injected HTML and simulated localStorage. Existing regression, localization, models and ocean checks plus new land/orientation suite. See TEST-REGRESSION-007.txt, TEST-LOCALES-007.txt, TEST-MODELS-007.txt, TEST-OCEAN-007.txt, TEST-LAND.txt. Some checks exercise JS logic directly. Browser screenshots at 844x390 and 390x844; not an iPhone hardware test.
- 3D actual WebGL rendering, physical iPhone Safari, long-session performance, all language strings/RTL layouts, medical review, full localization, iOS project and signing remain open.
- TestFlight gate HOLD. Native iOS should support portrait plus both landscape orientations, with landscape preferred at entry when OS permits; do not force rotation or block portrait. Validate camera and safe area on real hardware.

## Next
No.008: 30→60 sourced lesson drafts, per-species encounters and rescue cases, prioritize real accurate animal assets, continue external asset acquisition and improve GPU rendering. No.009 overseas exploration. No.010 product quality and complete localization; iOS and TestFlight after gates.

Final test totals: 73 + 55 + 36 + 24 + 46 = 234 passed. All five test processes completed with their expected pass totals.
