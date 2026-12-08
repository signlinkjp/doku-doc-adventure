# No.015-C — collected GLB staging assets (2026-12-09 JST)

30 actual binary GLB files: 20 Kenney, 7 Quaternius, 3 Smithsonian (processed scan LODs). All are staged only, not loaded by the game or iOS bundle. Acquisition via GitHub connector; direct container DNS failed. Source tree metadata, byte count and returned destination Git blob SHA matched. Creator pages for Kenney Nature, City Roads, City Suburban and Quaternius Animated Fish, Cute Fish, Ultimate Nature explicitly list CC0; see individual manifests. Smithsonian CC0 source records and mirror attribution/processing details are listed in smithsonian-04.json. Mirror bytes match, original vendor ZIP byte equivalence not verified. The 3 coral files require EXT_meshopt_compression, EXT_texture_webp, KHR_mesh_quantization; geometry was not decompressed. Four fish files contain one skin and one swim clip each; animation playback untested. Generic plants, buildings and fish are not scientifically identified Okinawa species. Coral specimen provenance is not proof of Okinawa occurrence; regional checks before use. Stylaster is a hydrocoral; do not label as Okinawan species without evidence.

## Next priority / not acquired
- CC0 Ovophis okinavensis (548.5k triangles on listing), ffish.asia/floraZia: https://sketchfab.com/3d-models/cc0-okinawa-pit-viper-o-okinavensis-18858ce6cc7c4a74b7f208a1c3a7b195
- CC0 Pterois lunulata, ffish.asia/floraZia: https://sketchfab.com/3d-models/cc0-luna-lionfish-pterois-lunulata-701f33ba0db84058900232bf7ee91fec
- CC0 Diploderma polygonatum polygonatum, background species: https://sketchfab.com/3d-models/cc0-okinawa-tree-lizard-b88769213880424eaf19a0f009ebcd51
- Okinawa actual underwater scan, Starfish & Sarcophyton, yuma.jp, CC BY (verify version and credit before redistribution): https://sketchfab.com/3d-models/starfish-sarcophyton-agisoftnaturechallenge-4fa1e45a5e7446908bb85d363e3ac5ad
- Reject noncommercial Alocasia sample: https://sketchfab.com/3d-models/alocasia-tropical-plants-pack-free-sample-48549be0bd6c4486b9962a78b109b0cd
- Sketchfab official download API requires user authentication: https://sketchfab.com/developers/download-api/downloading-models ; no authenticated download available here. Do not scrape viewer files or bypass login.
- Real Okinawan architecture, species-accurate poisonous plants/animals, standalone PBR textures, environment audio and humanoid animation remain open. No new gameplay assets adopted. No visual QA, scale calibration, performance or native build in this phase. Next: static GLB placement and scale calibration, Meshopt/WebP support, skinning and animations, actual rendered QA before adoption.

No main change, no workflow modification, no Actions or TestFlight requested. Prior game HTML stays intact.
