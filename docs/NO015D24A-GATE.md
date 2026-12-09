# No.015-D24-A: internal distribution gate

D24 run 48340609598 passed all archive and resource checks. Logs confirmed Xcode 16.4, 60 manifest entries, 12 quality checks, 19 SaveStore checks and ARCHIVE SUCCEEDED. This validates compilation but is not submission-compatible: Apple requires Xcode 26+ / iOS SDK 26+ from April 28, 2026; iOS SDK 27+ from April 2027.

D24-A adds a separate macos-26 readiness workflow on the dedicated branch only. It requires Xcode and iOS SDK major >=26, checks the exact synchronized Japan release, builds an unsigned archive, verifies its bundled resources and reports only whether existing signing configuration is present (not values). No certificate changes, signing, provisioning updates, Apple upload or main/old workflow changes.

Candidate version 0.15.0 (3) is the existing project value. Confirm the live App Store Connect build inventory before any signed build/upload; do not assume build 3 is unused. Past delivery success does not establish present credential validity. Confirm signing with the existing distribution route, without regenerating credentials unnecessarily. Do not use old root workflow for the nested release. Keep upload hold until scope of internal testing and medical/biological review, privacy/license checks, signing and version are approved. Physical device test follows approved internal delivery; public release remains gated.
