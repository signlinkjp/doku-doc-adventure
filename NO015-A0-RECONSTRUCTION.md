# No.015-A0 independent reconstruction

Source: DOKU-DOC-No015-checkpoint.zip (SHA-256 2f1b64459cf5d9ff0609e9edec5bce547623c97be6574a086973600422fa627e).
Local Work commit 6593071 was not found on GitHub and is not in the recovered archive. This is an independent reconstruction, not that commit.
Base: develop/no015-sync at 23c0393d7218a1d589d8d62bd116744768f86c51.
Keep upstream Info.plist and workflow byte-identical. Project signing settings recovered and verified from upstream; marketing version 0.15.0 and provisional build 3 taken from No.015. No change to gameplay.
Historical screenshots excluded from sync delta; full original archive retains them.
Actual Chromium tests: fullscreen 46; visual 34; world 214; locales 55; quality 217; model render 70; mock native bridge 9; wide field 16 passed. Ocean legacy test 10 passes then stopped at old 11.55 boundary; land legacy test stopped at obsolete grid layout assertion. Canvas fallback, no device/Xcode test.
Existing workflow is manual only but has old version/build and HTML-only resource assumptions, plus obsolete tests. Do not dispatch until those are fixed.
Direct Git remote connection from this environment fails DNS. No Actions or TestFlight run.
