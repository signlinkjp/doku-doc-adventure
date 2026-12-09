# No.015-D24 — Japan release validation / internal TestFlight handoff

## Immutable runtime
- Source checkpoint: ba6ada855739f4dfe6b92fbf17b436b4f27f1cf3
- Runtime: releases/no015-d23-d (not root web/ or ios/).
- Japan HTML SHA-256: 313c3967deb853e2fbc69462c8fa03921a876532fb2f7a411f676144b1eca2a8
- Bundle ID: jp.signlink.DokuDocAdventure. Project version/build: 0.15.0 (3), not confirmed available in App Store Connect.
- Re-extracted local checkpoint: 60 manifest files matched; offline preflight passed; quality tests 12/12; Swift SaveStore 19/19.
- Previous QA files inside release refer to earlier snapshots; do not confuse them with fresh D24 results.
- No gameplay or educational data change in D24.

## Unsigned macOS gate
A separate staging-only workflow .github/workflows/d24-japan-unsigned.yml uses a standard macos-15 runner with a 30-minute timeout, read-only contents permission, no Apple secrets, no signing and no upload. Trigger: a push modifying this workflow file on develop/no015-d23-staging. No changes to main or existing TestFlight workflow. Inspect Actions result and archive resource validation before declaring native build verified. An unsigned archive is not installable.

## Internal distribution gate (NOT yet authorized for automatic upload)
1. Confirm native archive build success and required Apple SDK / Xcode requirements.
2. Verify ASC app record matches bundle identifier, available marketing version/build, agreement status, team and signing/provisioning readiness without exposing credentials.
3. Complete or explicitly scope medical/biological review; keep non-clinical educational disclaimer, review emergency guidance, and exclude unreviewed content if necessary. Review privacy draft and licenses.
4. Use the verified nested Japan project for signed internal build. Never use the old root workflow as-is. Keep the current preflight upload hold until reviewed.
5. Verify signed archive/IPA, identifiers, entitlements, resources and build number; get explicit approval before Apple upload.
6. After approved internal upload, verify processing and tester group; measure iPhone continuous play, rendering/FPS, memory/heat, controls, audio, save/restore and offline behavior. Do not treat internal testing as App Store release.

No Apple upload performed. No changes to signing or main.
