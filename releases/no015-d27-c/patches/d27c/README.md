# D27-C patches

| file | role |
|---|---|
| `build_habitat_d27c.py` | writes `data/habitat-d27c.js`: final habitat tags/labels for the 76 wild lessons + deterministic substrate geometry (streams, ponds, marsh, tide pools, beach rocks, dunes, logs, relief, reef gardens, district centres) |
| `scenery.js` | the scenery layer, compiled *into* `app/render.js` (that file runs inside an IIFE, so `mesh`/`gl` are not global) |
| `apply_d27c.py` | applies the render/main/index edits, injects `scenery.js`, delegates D27-B's `habitatAt27`, patches the dev `main.js` |
| `convert_props.py` | glTF -> engine vertex format (17B/vertex, uint16 index, 3 JPEG maps), per-node groups, vertex-cluster decimation |
| `build_scenery_payload.py` | assembles the lazy `data/scenery27c.js` from the converted props + Ground083/Ground037 PBR sets |
| `sync_release.py` | mirrors `japan/web` to `japan/ios/DokuDoc/Web` (byte-identical) and the shared files to `development/web` |
| `test_d27c.py` | the D27-C suite |

Run order from the repository root:

```
python3 patches/no015-d27c/build_habitat_d27c.py releases/no015-d27-c
python3 patches/no015-d27c/build_scenery_payload.py releases/no015-d27-c/japan/web/data/scenery27c.js
python3 patches/no015-d27c/apply_d27c.py releases/no015-d27-c
python3 patches/no015-d27c/sync_release.py releases/no015-d27-c
```
