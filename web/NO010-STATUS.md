# DOKU DOC ADVENTURE!! v0.10.0 — No.010

## Changes
- Original v0.9.0 archive preserved byte-for-byte. All 69 lessons, original correct-answer indices, 8 exploration fields, FREE/PRO preview rules and 40-language selector retained.
- Added English draft info, scenario and individual doctor hint for remaining 39 lessons (117 translated fields), plus shared options, rationale, and self-encounter text. All 69 lesson names/info/scenes/choices/rationales/doctor hints have English entries. This is not an expert-reviewed translation or complete English UI. 38 other languages remain primarily UI previews with English fallback and possible Japanese interface text. No new medical advice introduced by this translation pass; clinician and translation review required before external distribution.
- Added persistent graphics quality setting: low / automatic-standard / high. Canvas render minimum intervals 100/70/50 ms; WebGL target intervals 33.33/22.22/0 ms, not measured FPS. Resolution DPR caps 1/1.5/2. Removed duplicate 2D world drawing while 3D active; minimap and HUD updates limited to 10 Hz; 2D view limited to 30 Hz. Entirely offscreen triangles omitted before Canvas sorting/painting. Visibility changes clear motion and save progress.
- Existing native-like landscape and adaptive portrait layout preserved. No new external models: DNS resolution of kenney.nl failed. No enlargement of the terrain, new wildlife AI, native iOS project, HTTPS public deployment, payments or online multiplayer implemented in this phase.

## Current tests
- TEST-WORLD010: 214; TEST-LAND010: 46; TEST-OCEAN010: 24; TEST-LOCALES010: 55; TEST-QUALITY010: 217. Total 556 passing checks, with overlapping checks included; not every historical suite rerun. 207 of new checks are three checks per lesson for 69 lessons. No JS page errors in these suites. Node syntax checks pass.
- Canvas buffer dimensions at simulated 844x390 / DPR 2: low 503x209 = 105127 pixels, standard 755x313 = 236315 pixels, high 1007x417 = 419919 pixels. Low mode ~75% fewer buffer pixels than high; not a measured FPS, CPU, memory, heat or battery reduction. GPU unavailable, so WebGL execution remains unverified.
- Local HTTP navigation blocked by browser environment (ERR_BLOCKED_BY_ADMINISTRATOR); see TEST-HTTP-BLOCKED010.txt. Successful persistence checks use simulated storage snapshots only. No actual Safari/iPhone test.
- No paid resources, no Apple submission, no GitHub Actions.

## Release status
HOLD for TestFlight. See IOS-HANDOFF010.md and RELEASE-GATES.md. No.011 should prioritize actual iPhone/WebGL tests, source integration into an iOS host, actual storage, native orientation and performance. Realistic species assets and full translations are unfinished. Do not claim all 40 languages complete or the game medically reviewed.
