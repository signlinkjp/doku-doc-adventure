# No.015-A / B: WebGL recovery and direct-light material prototype
Base: GitHub develop/no015-sync at e07c158363530ba9a35fce7ac70fe933d0962888; reconstructed v0.15.0 archive. No gameplay rules, lesson data, signing, marketing version or save format changes. No new external downloads. No new third-party dependency.

## Implemented
- Existing main renderer: WebGL 1.0 direct-light GGX BRDF, Fresnel/roughness/metallic parameters, ambient sky/ground colors and distance fog. This is not full glTF PBR: no IBL, normal/metallic/roughness maps or shadow map yet. Existing contact shadows and Canvas fallback retained.
- A 256x256 JPEG derivative (9,960 bytes) of inherited Poly Haven CC0 rock texture (source ledger NO014B-ASSETS.csv) is embedded offline; triplanar sampling for cliff-corner rock meshes in standard/high modes, disabled in low. Original 1K file unchanged. No claim of real Okinawan rock scan.
- graphicsStatus adds renderer, texture readiness, GPU errors, actual draw calls and submitted triangle counts. Counts are per rendered frame, not FPS or visible triangles.
- Independent gpu-lab015b.html reads three inherited static GLBs directly, with index/accessor validation, node transforms and flat normals when absent. PBR light is intentionally applied even to unlit sample models for demonstration. File input is local, 16 MiB limit. Supported subset: embedded BIN, static TRIANGLES, opaque base-color factors; no skin, animation, texture-bearing glTF material, morph, compression or external URI. Existing game meshes still use preconverted arrays, not this loader.

## Environment and actual test results
Chromium headless EGL initialization failed (xcb_connect). Xvfb headful + ANGLE SwiftShader succeeded: WebGL 1.0 / Vulkan software backend, not physical GPU. npm registry DNS blocked, so Three.js/Babylon.js not acquired or compared experimentally. No paid services, no Actions, no TestFlight.
Commands (from web/):
`xvfb-run -a -s '-screen 0 1280x900x24' python test_gpu015b.py`
`xvfb-run -a -s '-screen 0 1280x900x24' python test_glb015b.py`
New: 27 main WebGL and 13 GLB lab checks passed. All 8 regions + museum rendered; actual screenshots. Software backend submitted 37–750 draws, 1,968–46,858 triangles at sampled positions. No FPS, power or thermal claim.
Canvas regression: fullscreen 46 (initial parallel run timed out, serial retry passed), wide 16, world 214, quality 217, locales 55, mock native bridge 9, render 70: 627 total. Combined new 40 + 627 = 667 checks (some overlap). Old ocean/land regression incompatibilities remain; not claimed passed. No Xcode build / iOS device testing. Main and iOS bundled HTML byte-identical. Old workflow unchanged; still needs resource/version/test criteria updates before dispatch.

Next: acquire verified external GLBs and textures, extend loader to production use, spatial placement, shadows/IBL, real-device benchmarking. Okinawan scenery and species geometry not yet realistic.
