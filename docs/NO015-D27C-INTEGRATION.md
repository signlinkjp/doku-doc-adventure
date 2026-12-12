# No.015-D27-C 統合 — QL-007 クイズ・W-001 世界版・新規CC0軽量アセット

2026-12-12 / ブランチ `feat/no015-d27c`（D27-C の `516b86e` の上）

ユーザー指示（#66717・#66729「開発成果統一・正式統合指示」）に沿って、別AIが作った3つの成果をこのリポジトリへ正式配置した。
**本編のコード・データ（`releases/no015-d27-c`）は1バイトも変えていない**。追加は新しいフォルダだけで、本編はクイズも世界版もまだ読み込まない。

| 成果 | 受領元 | 配置先 | 検証 |
|---|---|---|---|
| QL-007 クイズ（863問・辞典50・模型28） | `DOKU-DOC-QL007-quiz-lab.zip`（17.3MB, 102ファイル） | `quiz/` | `node test-ql007.cjs` 887 PASS / 0 FAIL、`python3 test-ui-ql007.py` 863問・920操作・JSエラー0 |
| W-001 世界版研究（54教材候補・既存100ID対応表） | `DOKU-DOC-UNIFIED-LATEST-2026-12-12-….zip` の `03_WORLD_CURRENT/doku-world-W01` | `research/world-w001/` | `node --test test.mjs` 72 PASS / 0 FAIL |
| 新規CC0軽量GLB（ヘビ3種・苔岩・サンゴ） | `downloads/doku-doc-new6-lite/`（計3.4MB） | `assets/models/new-cc0/` | glTF 2.0ヘッダ・宣言長・三角形数を再検査（5件一致）。本編未接続 |
| CC0モデルパック（quiz の source_path 参照先） | UNIFIED パック `04_ASSETS/01_CC0_RECEIVED/doku-doc-cc0-assets` の models+licenses | `quiz/doku-doc-cc0-assets/` | `quiz-bank.json` の model `source_path` 20件すべて解決 |

## 1. なぜこの配置か

- 本編（`releases/no015-d27-c`）は D27-C のままで、`japan/web` と `japan/ios/DokuDoc/Web` がバイト一致、`index.html` 22,960B、初回パース 1.3MB、重い3Dデータは遅延読込という現在の軽量性を保つ。統合物を本編へ混ぜると、その前提（index.html 64KB未満・boot 1.6MB未満・D26の遅延読込10ファイル不変）を壊す危険があるため、まず独立フォルダで受けて検証を通した。
- `quiz/` は QL-007 のラボ一式（問題バンク・エンジン・UI・観察3D・辞典・原本・監査JSON・テスト・プレビュー）。`quiz-bank.json` は QL-006 の532問を全フィールド完全一致で含み、追加331問で計863問。100教材すべて7問以上。
- `research/world-w001/` は W-001 のデータと判定試作（`release-gate.mjs`）。54候補は**公開承認前の候補**であり、既存100 ID と合わせて154種の確定登録ではない。`legacy100-crosswalk.json` は学名照合前なので自動統合しない。
- `assets/models/new-cc0/` は受領した軽量GLBと検品 `manifest.json`。本編の `scenery27c.js` はこのフォルダを読まない（配置と記録のみ）。

### サンゴ原本だけリポジトリに入れていない理由

`coral-prionastraea-lite.glb` は同梱の検品記録が「ライセンス表記なし（Smithsonian Open Access/CC0想定・要確認）」としており、
他の5点のように配布元の CC0 表記もない。このリポジトリは公開リポジトリなので、権利未確認のスキャン成果物を push すると再配布になる。
そのため**サンゴ軽量GLBはコミットに含めず**、復元用ZIP（`downloads/`）にだけ収録し、`assets/models/new-cc0/README.md` と `manifest.json` に状態を記録した。
ヘビ3種は原本ファイル名に `cc0___` の表記があるため収録したが、作者・配布元URL・取得日の証跡は未取得で、公開前の確認が要る（README に明記）。

## 2. 回帰テスト（統合後、この環境で再実行）

本編は無変更だが、統合後に全件を回し直した。Chromium は SwiftShader WebGL（`LD_LIBRARY_PATH=/workspace/.chromelibs/usr/lib/x86_64-linux-gnu`、`CHROMIUM=…/chrome-headless-shell`）。

| スイート | 結果 |
|---|---|
| `releases/no015-d27-c/japan/web/test_d26.py` | 38 PASS / 0 FAIL |
| `releases/no015-d27-c/japan/web/test_d27b.py` | 26 PASS / 0 FAIL |
| `releases/no015-d27-c/japan/web/test_d27c.py`（japan） | 53 PASS / 0 FAIL |
| `releases/no015-d27-c/development/web/test_d27c.py`（dev） | 49 PASS / 0 FAIL |
| `quiz/test-ql007.cjs` | 887 PASS / 0 FAIL（複数選択・組み合わせの全2,220通りを含む） |
| `quiz/test-ui-ql007.py` | 863問・920回答操作・25模型回転・辞典50・JSエラー0 |
| `research/world-w001/node --test test.mjs` | 72 PASS / 0 FAIL |

D27-C が主張する軽量性・整合は維持されている: `index.html` 22,960B、boot 1,308,606B、`habitat-d27c.js` の candidate 0、100地点×412問の回答、GLエラー0。

## 3. 実行方法

```bash
# クイズ（Node 22）
cd quiz && node test-ql007.cjs
cd quiz && python3 test-ui-ql007.py          # Playwright + Chromium

# 世界版
cd research/world-w001 && node --test test.mjs

# 本編
cd releases/no015-d27-c/japan/web
python3 test_d26.py 8991 japan
python3 test_d27b.py 8992 japan              # CHROMIUM 環境変数で chromium のパスを指定
python3 test_d27c.py 8993 japan              # 内部で preflight_d9.py（web==iOS Web）も実行
cd ../../development/web && python3 test_d27c.py 8994 dev
```

## 4. TestFlight 発火準備の状態（2026-12-12 に確認）

**結論: D27-C を載せられる発火経路が今は無い。** 既存ワークフローはどれも D27-C の `releases/no015-d27-c/japan/ios` を見ていない。

| ワークフロー | 対象 | トリガ | D27-C を載せられるか |
|---|---|---|---|
| `ios-testflight.yml`（DOKU DOC ADVENTURE iOS TestFlight (internal)） | リポジトリ直下の `ios/DokuDoc.xcodeproj`（No.011 世代 0.11.0 / Build 1・単一 `index.html`）と `web/` | `workflow_dispatch` のみ（手動・入力: signing / marketing_version / build_number / upload） | 不可。`cmp web/index.html ios/DokuDoc/Web/index.html` と `ls ios/DokuDoc/Web == index.html` を検証する旧世代専用。2026-12-08 の実行は成功し `Upload to TestFlight (internal)` まで通っている（run 48190074471） |
| `d24b-japan-signed.yml` | `releases/no015-d23-d`（0.15.0 / Build 3、internal-only IPA を書き出すだけでアップロードしない） | `develop/no015-d23-staging` への push で、しかも自分自身の workflow ファイルが変わった時だけ | 不可 |
| `d24a-japan-readiness.yml` / `d24-japan-unsigned.yml` | 同上 | 同上 | 不可 |

D27-C を TestFlight に載せるには、次のいずれかが要る。

1. `ios-testflight.yml` に「リリース世代」入力を追加し、`PROJECT` を `releases/no015-d27-c/japan/ios/DokuDoc.xcodeproj`、テストを `japan/web/test_d26.py`・`test_d27b.py`・`test_d27c.py`（HTTP配信＋Playwright、`CHROMIUM` に `/usr/bin/chromium` を渡す）と `japan/ios/scripts/preflight_d9.py` に差し替える。
2. または D27-C 専用ワークフローを新設する（D24-B と同じ macos-26 / manual signing 経路）。

発火前に必要な作業:

- **バージョン/ビルド番号**: D27-C のプロジェクトは `MARKETING_VERSION = 0.15.0` / `CURRENT_PROJECT_VERSION = 3`。D24-B が App Store Connect の既存 Build 3 を read-only API で確認している（`docs/NO015D24B-SIGNED-GATE.md`）。同じ番号では再アップロードが弾かれるので、`0.16.0 (1)` などへ上げるか、アップロード時に build_number を上書きする（D24-B は再採番を無効にしているので、その方式を流用するなら入力で明示）。
- **アップロード抑止**: `releases/no015-d27-c/japan/ios/scripts/preflight_d9.py` は `--upload yes` で `D21 internal handoff hold…` を出して必ず失敗する（意図的なゲート）。解除には、医療・生物コンテンツの内部テスト範囲、実機、ASC識別子、ワークフローの確認が要る。
- **Secrets**（D24-B が 2026-12-10 の成功実行で使用、GitHub API では一覧取得不可のため名前は repo の docs 由来）: `APP_STORE_CONNECT_KEY_ID` / `APP_STORE_CONNECT_ISSUER_ID` / `APP_STORE_CONNECT_PRIVATE_KEY` / `IOS_TEAM_ID`（TGBNH8WJV6）/ `IOS_DIST_CERT_P12_BASE64` / `IOS_DIST_CERT_PASSWORD` / `IOS_PROVISIONING_PROFILE_NAME`（必須）/ `IOS_PROVISIONING_PROFILE_BASE64`（任意）。
- バンドルIDは D27-C でも `jp.signlink.DokuDocAdventure` / team `TGBNH8WJV6`、`DokuDoc/Web` はフォルダ参照（`lastKnownFileType = folder`）。`japan/ios/DokuDoc/Web` は `japan/web` とバイト一致で、`preflight_d9.py` が全ファイル一致を検証する。

## 5. この統合で終わっていないこと

- 本編へのクイズ組み込み（`engine.js`/`ui.js` の段階取り込み、旧412問との重複排除、保存キー移行）は未着手。QL-007 は独立ラボのまま。
- QL-007 の863問は `review: editorial_candidate`。生物学・医学の専門家監修前で、種同定・毒性・治療判断には使えない。旧532問には誤答監査の hard 15件・warning 53件が継承所見として残る（指示どおり未修正）。
- W-001 の54候補は学名・分布・医療情報・素材権利の確認前。`release-gate.mjs` は本編・CIに未接続（全候補を fail-closed で止める試作）。
- 軽量GLBは iPhone 実機の FPS・メモリ・発熱未測定、本編の3体キャッシュへの搭載も未着手。
- TestFlight: 既存ワークフローは D27-C を対象にしていないため、発火しても D27-C は載らない（上の §4「TestFlight 発火準備の状態」を参照）。

## 6. TestFlight ワークフロー更新案（2026-12-12・準備完了／未適用）

- `.github/workflows/ios-testflight.yml` は今も No.011 世代（リポジトリ直下 `ios/`・`web/` の1枚 `index.html`）専用で、D27-C は載らない。これを置き換える完成版を **`docs/ios-testflight.yml`** に用意した（D24-B の動く設定 = manual 署名 + `testFlightInternalTestingOnly` + `manageAppVersionAndBuildNumber=False` をベース）。
  - 対象: `releases/no015-d27-c/japan/ios/DokuDoc.xcodeproj`（共有 scheme `DokuDoc`、`DokuDoc/Web` はフォルダ参照）
  - テスト（Secrets 不要・ubuntu）: `preflight_d9.py`（`japan/web` と `japan/ios/DokuDoc/Web` の全ファイル一致）、`test_d26.py` / `test_d27b.py` / `test_d27c.py`、`test_quizlab_d27c.py`、`quiz/test-ql007.cjs`（887）
  - 版数: 既定 **0.16.0 / Build 4**。プロジェクト値（0.15.0 / 3）は書き換えず `xcodebuild` の引数で上書きし、`build_number` がプロジェクト値 3 より大きいことを検証する（入力で明示も可）
  - 署名: `signing=none`（既定・Secrets 不要）/ `manual` / `automatic`、`upload=yes` で TestFlight **内部テストのみ**（App Store 提出なし）
- ASC 実測（2026-12-12 14:15 JST・read-only API）: App `6844602332` のビルドは **1 / 2 / 3** の3件、最新 **Build 3 = 0.15.0 `VALID`**。App Store バージョンは `1.0 PREPARE_FOR_SUBMISSION`（未提出）。
- 適用方法: GitHub で `.github/workflows/ios-testflight.yml` を開き、`docs/ios-testflight.yml` の全文で置き換える（この環境の資格情報でワークフローを直接書き換えるのは指示により行っていない）。
- 予定する順序: `signing=none` で D27-C の archive が macOS 上で通ることを1回確認 → `signing=manual, upload=no` でIPA検証 → `signing=manual, upload=yes`（Build 4）。
