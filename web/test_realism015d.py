#!/usr/bin/env python3
"""Static source contract only; not a GPU or visual test."""
from pathlib import Path
root=Path(__file__).resolve().parents[1]
web=(root/'web/index.html').read_bytes()
assert web==(root/'ios/DokuDoc/Web/index.html').read_bytes()
s=web.decode()
for marker in ['uniform mediump float timeD','uniform float surfaceD','snakePoseCount015D=24','reefFish(f,t)','fishFin015D','creatureSurface015D=previous','m.wind015D=true','detailD=S.quality!==']:
    assert marker in s, marker
assert 'S.quality!==' in s
print('Static source contract PASS; no GPU or visual validation')
