# DOKU DOC ADVENTURE!! — iOS（No.011 / v0.11.0）

毒・危険生物をテーマにした科学アドベンチャー（オフライン教材ゲーム）の iOS 版です。
中身は **UIKit + WKWebView** の 1 ターゲットで、教材は `web/index.html`（1 枚に同梱・外部通信なし）をそのまま
アプリ内 `DokuDoc/Web/index.html` に持たせています。

- Bundle ID: `jp.signlink.DokuDocAdventure`
- Team ID: `TGBNH8WJV6`
- Version / Build: `0.11.0 (1)`
- 最低 iOS: 16.0（暫定）
- プライバシー: データ収集なし・トラッキングなし（`PrivacyInfo.xcprivacy`）
- 保存: 端末内の JSON スナップショットのみ（`SaveStore.swift`、外部送信なし）

## 構成

| パス | 内容 |
| --- | --- |
| `ios/DokuDoc.xcodeproj` | Xcode プロジェクト（共有 scheme `DokuDoc`） |
| `ios/DokuDoc/` | AppDelegate / SaveStore / Info.plist / PrivacyInfo.xcprivacy / Assets.xcassets / Web/index.html |
| `web/` | 教材のソース（`index.html`）と回帰テスト（`test_*.py`）・開発用プレビュー |
| `.github/workflows/ios-testflight.yml` | 手動実行の iOS ビルド / 署名 / TestFlight 内部送信 |
| `NO011-STATUS.md` | No.011 の実装メモ |
| `releases/no015-d27-c/` | 現行の本編（D27-C）。`japan/web`・`japan/ios`・`development/web` |
| `quiz/` | QL-007 クイズラボ（863問・辞典50・模型28）。本編へ組み込み済み（`patches/d27c-lab/`・`quiz/INTEGRATION-NOTES.md`） |
| `research/world-w001/` | W-001 世界版研究データ（54教材候補・既存100ID対応表・公開判定試作） |
| `assets/models/new-cc0/` | 新規受領CC0素材の軽量GLBと検品記録（本編未接続） |
| `docs/NO015-D27C-INTEGRATION.md` | 2026-12-12 の統合内容・テスト結果・TestFlight 発火準備の状態 |

`web/index.html` と `ios/DokuDoc/Web/index.html` は**バイト一致**でなければいけません（ワークフローが検証します）。

## ワークフローの使い方（Actions → DOKU DOC ADVENTURE iOS TestFlight (internal) → Run workflow）

1. `signing=none, upload=no` … 署名なし archive の検証（Secrets 不要・費用 $0）
2. `signing=manual, upload=no` … 既存の Apple Distribution 証明書 + App Store 用プロファイルで IPA を作る
3. `signing=manual, upload=yes` … TestFlight（内部テスト）へ送信（App Store 提出はしない）

必要な Secrets（2・3 で使用）:

```
APP_STORE_CONNECT_KEY_ID / APP_STORE_CONNECT_ISSUER_ID / APP_STORE_CONNECT_PRIVATE_KEY
IOS_TEAM_ID
IOS_DIST_CERT_P12_BASE64 / IOS_DIST_CERT_PASSWORD
IOS_PROVISIONING_PROFILE_NAME        # 必須（DOKU DOC ADVENTURE App Store CI）
IOS_PROVISIONING_PROFILE_BASE64      # 任意（未登録なら名前で取得を試みる）
```

## テスト

`web/` の回帰テスト（Playwright + Chromium。`/usr/bin/chromium` を使います）:

```
cd web
python test_world009.py      # 214 checks
python test_land008.py       #  46 checks
python test_ocean.py         #  24 checks
python test_locales008.py    #  55 checks
python test_quality010.py    # 217 checks
python test_render008.py     #  70 checks
python test_ios011.py        #  11 checks（オフライン起動・ネイティブ保存ブリッジ）
```

`test_models.py`（30モデル前提）/ `test_lessons008.py`（60教材前提）/ `test_browser.py`（博物館6件前提）は
No.005〜010 時点の古い前提で書かれた過去版テストで、現在の 69 教材・69 モデル・博物館5件では失敗します
（現行スイートには含めていません）。`test_land.py` / `test_locales.py` は旧版ですが現行でも通ります。

## 注意（リリースゲート）

- 医療教材は未監修です。**内部テスト専用**で、医療判断・外部配布・課金には使いません。
- iOS 27 SDK（Xcode 27）以降、UIScene 非対応の UIKit アプリは起動できなくなります。
  現行の Xcode 26 では警告のみですが、その前に `SceneDelegate` への移行が必要です。
