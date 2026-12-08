# DOKU DOC ADVENTURE!! v0.6.0 / No.006

## Base and scope
- Base: DOKU-DOC-ADVENTURE-v0.5.0-No005-source.zip, byte-identical backup DOKU-DOC-No006-checkpoint.zip.
- Original 30 lessons, 40 locale selector and label dictionaries, Free/Pro, Doctor, rewards, museum retained. No new medical advice added.
- Ocean simulation: target depth 0–3 fictional units, continuous ascent/descent, horizontal acceleration and drag, bounds, circular reef obstacle proxies with vertical clearance, pause during modal, reset on travel. Depth is not real diving guidance. Depth resets after reload.
- Vertical distance included for automatic sea self-encounter; original nearby observe and training controls remain horizontal-distance based (remote training/observation). Not a full-body collision mesh; only nearest horizontal lesson is considered for automatic encounters. Existing equip effects remain game abstractions.
- Eight generic background fish use time-driven schooling path; existing marine hazard movement tuned by group. Not autonomous real species behavior or pathfinding. Procedural reef branches, sand floor, and water background changes by depth. Swim pose changed. No real hydrodynamics, oxygen/decompression simulation, or real-life diving instruction.
- Integrated geometry from three actual prepared GLBs from No.005-B, using offline flattening of mesh vertices/normals into renderer data, re-centered and recolored: grass tile (forest/mainland), water tile (beach/surface), cliff corner (reef). Original and prepared files plus provenance retained under assets/no005b. No new external assets retrieved. Not full GLB runtime import; no texture or skeletal asset import.
- New depth HUD Japanese/English fallback; all 40 existing locale selections retained; full 40-language translation not complete.

## Tests actually run
- Python BUILD-OCEAN.py (trimesh conversion; deprecation warning only); Node syntax check on inline JS.
- test_browser.py: 73 PASS, test_locales.py: 55 PASS, test_models.py: 36 PASS, test_ocean.py: 24 PASS. Total 188. Chromium with mocked localStorage; Canvas perspective renderer. Some ocean checks exercise deterministic physics directly, not exclusively through UI. No independent medical validation, real device performance, WebGL render, iOS build, HTTPS hosting, or multiplayer network testing.
- Screenshots: preview-no006-surface.png and preview-no006-dive.png, from current build.
- TestFlight gate: HOLD. No iOS upload, no GitHub Actions, no paid service.

## Next
No.007 terrestrial exploration: source actual CC0 trees, jungle, buildings and roads, add environment streaming, collision and navigation, distinguish background geometry from scientifically accurate species models. Continue asset acquisition; preserve original lesson IDs and rules. No.008 target 60 reviewed lesson drafts, then overseas areas, full localization, device tests and iOS packaging.
