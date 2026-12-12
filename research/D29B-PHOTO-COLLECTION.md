# D29-B photo collection
Run `node tools/d29b-collect-photos.cjs` with a real identifying DOKU_COMMONS_USER_AGENT on a network-enabled machine. Reads the 100-target registry. Stages at most one candidate per target with source URL, creator, license URL and SHA-256. Only CC BY or CC0 URLs accepted automatically; other licenses require manual workflow. Search candidates are never treated as confirmed identifications. No photos downloaded during this session; no images added to app. Manual taxon and provenance review required before creating a bundled approved local photo manifest. See https://commons.wikimedia.org/wiki/Commons:Machine-readable_data and https://www.mediawiki.org/wiki/API:Imageinfo .
## D29-C follow-up (2026-12-13)
The 100 targets now have real files: see `research/d29c-photo-ledger.json` and
`research/d29c-photo-taxa.json`. The collector is `tools/d29c-collect-photos.py`; it accepts
only CC0 / Public Domain / CC BY 2.0-4.0 and requires the genus in the Commons file title, so a
description mention of a taxon cannot pull in a lookalike photo. iNaturalist research-grade
observations fill gaps only when the photo's own licence is CC0 or CC BY. Files are staged in
`releases/no015-d27-c/*/web/assets/photos29c/{photo,thumb}` and wired in through
`data/photos29c.js`.
