# D26 test suites
- `web/test_d26.py` is the D26 suite: 100 topics / 412 questions, every site and every answer, world extents, boundary clamp, district spread, split/lazy payload, onihitode model, quality guard. Run `python3 test_d26.py <port> japan` from `japan/web` (or `... dev` from `development/web`). It needs Playwright Chromium and a local HTTP server it starts itself.
- The D23/D24 `test_d20.py` / `test_d21.py` loaded the page with `set_content` and assumed one inline script; their assertions (412 questions, mastery, zone textures) now live in `test_d26.py`.
