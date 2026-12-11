# No.015-D26 (integrated D25 world scale, split payload, districts, culling)
- `japan/web` and `japan/ios/DokuDoc/Web` are identical (index.html + app/ + data/ + assets/).
- index.html: 22638 bytes (D23-D was 29,928,602 bytes). Scripts parsed before first paint: 1214505 bytes (curriculum + terrain maps + app/main.js + app/render.js). Deferred 3D payload: 29678884 bytes in data/*.js, loaded after first paint through `window.d26Data`.
- The D25 world scale is part of `app/main.js` / `app/render.js`; `patches/no015-d25/apply_world_scale.mjs` is historical.
- Fields: forest/sea/town/beach 160, mainland 240, Asia 320, museum 12; human/doctor 0.65 (museum 1).
- Lesson placement, field labs, rescue posts and supply posts use the district plan (`window.districtsD26`, `window.worldScaleD26`). Props use an 8m spatial grid.
- The crown-of-thorns starfish GLB was converted to the engine vertex format for the オニヒトデ lesson (`patches/d26/star-model.json`, 977KB incl. 1024/512 maps).
- Prior QA files describe earlier builds. Device QA, Xcode archive, signing and App Store Connect review are still pending.
