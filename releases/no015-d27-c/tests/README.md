# D27-C test suites

- `web/test_d27c.py` — D27-C suite (53 checks japan / 49 checks dev): habitat catalogue for all
  100 lessons (76 wild + 24 exhibits, 0 candidates, 0 mismatches), streams/ponds/fallen logs/mossy
  rocks/tide pools/coral gardens, ground relief and channel depth, all 100 sites reachable and
  collision free with >=3m spacing, 412 questions, 6 zone WebGL draws, onihitode GLB, motion profiles,
  CC0 prop payload (lazy, <1.2MB, <=6k triangles per model), preflight, no page errors.
  Run from `japan/web`: `python3 test_d27c.py 8991 japan` (or `... dev` from `development/web`).
- `web/test_d26.py` — D26 regression (38 checks): split payload, world scale, districts, spatial
  grid, zone renders, onihitode, quality guard.
- `web/test_d27b.py` — D27-B checks (26), loaded through the DOM without a server.
- All suites need Playwright Chromium. In this container Chromium also needs
  `LD_LIBRARY_PATH=/workspace/.runtime/libs` (libnspr4).
