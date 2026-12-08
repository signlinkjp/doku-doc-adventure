# No.011 — v0.11.0 / iOS integration candidate
作業基点: DOKU-DOC-ADVENTURE-v0.10.0-No010-source.zip（復元用ZIPへ同一バイトコピー）。

## 実装
- Xcode project (UIKit + WKWebView, no external SDK dependency), shared scheme, Info.plist, 1024px RGB app icon derived from adopted SVG, provisional privacy manifest.
- Bundled offline HTML identical to updated web/index.html. Native local JSON snapshot with validation and atomic writes, document-start restore, save acknowledgment and suspend hook. Browser fallback unchanged when not embedded. Underwater depth is not persisted across relaunch, matching prior behavior.
- Both landscape orientations preferred by layout, portrait supported; safe-area constraints; no forced rotation. Actual native startup orientation depends on OS.
- External reference links opened outside WebView on explicit link activation; native behavior untested.
- Version 0.11.0 / Build 1; com.example.dokudocadventure provisional, iOS 16 minimum provisional, no signing team. PRO remains free development preview, no actual payments/multiplayer.

## 実行結果
- No.010 selected regression suites: 214 world + 46 land + 24 ocean + 55 locale + 217 quality = 556 PASS in Chromium with simulated browser storage; overlapping checks included.
- 9 JS native-bridge simulation PASS (offline injected content, snapshot restore, failure acknowledgment, rotation, suspend). Actual file navigation blocked (ERR_BLOCKED_BY_ADMINISTRATOR).
- 15 Swift Foundation SaveStore checks PASS on Linux, including unicode, atomic writes, corrupted/oversize rejection. Not iOS execution.
- Swift source syntax parsing and plutil lint for pbxproj/Info.plist/privacy manifest PASS; no SDK typecheck or Xcode build performed.
- No actual GPU/WebGL (Canvas fallback), physical iPhone, simulator, signing, IPA, archive, or Apple submission. No new assets, medical review, or full localization. Additional cost 0, Actions unused.

## 判定
Mac上でのネイティブビルド・内部テスト準備工程へ引き渡し可能。TestFlightアップロードはまだHOLD。正式Bundle ID・Team・App Store Connect状況・実機保存・GPU描画・教材の内部テスト承認を確認後、内部配布へ。医療監修・翻訳・外部配布は別ゲート。詳細は ios/TESTFLIGHT-HANDOFF.md。
