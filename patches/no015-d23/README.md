# No.015-D23-A staging
This branch is based on main, NOT the current D22-I-C game. Only the incremental rendering patch is staged. Do not build or deploy from this branch yet.

Apply `python patches/no015-d23/apply_d23.py SOURCE OUTPUT` to the D22-I-C Japan and development HTML files. Expected Japan output SHA-256: `fcd6da380d79414eb72aa01f1f56818669a8922e3ddc4d4b8af63cbdc358cd43`. Expected development output: `c51ded370f99db2c4e9e24c4ebc3a093df7484323939b8278884dd337f9999d1`.

Use D22-H Japan TestFlight source as the native base, replace web/index.html and ios/DokuDoc/Web/index.html with the D23-A Japan HTML, preserve signing, assets and the upload hold, then run ios/scripts/preflight_d9.py. Locally syntax 4/4, mock 18/18, Swift save 19/19, preflight pass. Real browser navigation blocked by administrator; all-field GPU visual QA and iPhone testing pending. No Actions run, no Apple submission, no main change. Full latest-source synchronization remains required.
