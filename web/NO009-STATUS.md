# DOKU DOC ADVENTURE!! v0.9.0 — No.009

## Implementation
- Based on No.008. Original source archive copied byte-for-byte to DOKU-DOC-No009-checkpoint.zip.
- Added three fictional PRO exploration fields: eastern Australia grassland, Amazon rainforest, Great Barrier Reef. Total 8 exploration fields plus museum.
- Added 9 region-specific educational records (69 total; Australian reef records are regional variants, not additional unique species). Scientific names/taxa and source URLs in world009-data.json. Three new stylized model families for spider, ant, frog, plus elapid model. New regional land roaming is a simple bounded animation, not ecological simulation.
- New land layouts include lab and clinic exteriors, eucalyptus/canopy trees, a decorative Amazon river, collision proxies. Australian reef uses shared ocean physics and obstacle layout with different palette. No building interiors, river swimming, actual geographic map or live rescue.
- FREE: domestic fields, basic safety guidance, previously earned collection retained. PRO preview: three overseas fields; downgrade returns to forest; saved FREE overseas state is normalized. No payment backend or multiplayer. All training is fictional and clinician review remains outstanding.
- Landscape primary and portrait adaptive; 40 existing language options. New lesson names in English, body Japanese draft, other 38 languages main labels only. First 30 English drafts retained. Existing external CC0 meshes reused; no newly downloaded assets.

## Tests run on current source
- TEST-WORLD009.txt: 214 checks (including all 69 observation/rescue/master flows, mode travel gating, downgrade, new region assets, museum, portrait and dive).
- TEST-LAND009.txt: 46 checks.
- TEST-OCEAN009.txt: 24 checks.
- TEST-LOCALES009.txt: 55 checks.
- Total 339 checks, overlapping categories included. No JS page errors in these suites. Historical complete 73-test and 69-model pixel suites not rerun. Tests use Chromium Canvas fallback and simulated storage; no native iPhone/Safari, WebGL GPU verification or actual payment entitlement verification.

## Remaining
- Realistic species-specific models, larger terrain, regional medical protocols reviewed by qualified experts, complete translations, performance, iOS build and TestFlight. PRO cooperative modes remain design only. TestFlight HOLD. No upload, no paid resources.
