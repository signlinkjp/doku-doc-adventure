# D29 verification / limits
- JavaScript syntax parsed for development and Japan main.js and shared render.js. Japan Web and bundled iOS copies have identical blob hashes at first D29 commit.
- Compare against c5c37e4: quiz banks and native QuizStore/SaveStore not changed; save key preserved. Actual 863 question runtime regression and upgrade-save restoration not run.
- GPU change: skip the background world draw during modal display, continue the existing specimen preview, stop draws while document hidden. No device timing or GPU quality claim.
- Audio: playback audio session intentionally plays when silent switch is engaged and mixes with other apps; effect test reports whether playback was scheduled, not whether speaker output is audible. iOS build and listening pending.
- Source-only photo catalogue and asset candidates; no downloaded binaries, offline photo coverage, or forest/town/undersea visual improvement claims. Existing D28-J assets remain.
- Main untouched; no TestFlight upload. Run existing preflight, D26/D27/quiz-lab suites, then compare device 30s frame stats and verify launch, silent mode, foreground return, dive/surface, save restoration, three regional editions.
## D29-C (real photos, second model payload, reef density)
- 100 real photographs downloaded (Commons 93 / iNaturalist 7), licences limited to CC0, Public Domain and CC BY 2.0-4.0; ledger holds file page, author, licence and SHA-256 for every image and `quiz/test-d29c.cjs` re-verifies all 100 hashes in all three web trees.
- Photo resizing and the app gallery were rendered in Chromium; natural image width 1000 px confirmed. Species identity is the uploader's claim on Commons/iNaturalist, and genus-only references are labelled in the app.
- 21 additional CC0 GLB models converted (2 LODs, albedo/normal/ORM); residency cap 14/8 and per-frame budget 9 bundles are enforced by the updated D28-G test. Placement is deterministic and bounded per bundle.
- SwiftShader screenshots prove geometry, textures, placement and photo loading only. No iPhone frame timing, memory or audio verification. No iOS build. main untouched, no TestFlight.
