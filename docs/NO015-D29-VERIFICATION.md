# D29 verification / limits
- JavaScript syntax parsed for development and Japan main.js and shared render.js. Japan Web and bundled iOS copies have identical blob hashes at first D29 commit.
- Compare against c5c37e4: quiz banks and native QuizStore/SaveStore not changed; save key preserved. Actual 863 question runtime regression and upgrade-save restoration not run.
- GPU change: skip the background world draw during modal display, continue the existing specimen preview, stop draws while document hidden. No device timing or GPU quality claim.
- Audio: playback audio session intentionally plays when silent switch is engaged and mixes with other apps; effect test reports whether playback was scheduled, not whether speaker output is audible. iOS build and listening pending.
- Source-only photo catalogue and asset candidates; no downloaded binaries, offline photo coverage, or forest/town/undersea visual improvement claims. Existing D28-J assets remain.
- Main untouched; no TestFlight upload. Run existing preflight, D26/D27/quiz-lab suites, then compare device 30s frame stats and verify launch, silent mode, foreground return, dive/surface, save restoration, three regional editions.