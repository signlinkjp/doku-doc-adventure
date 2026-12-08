# No.015-D9 — 検証ブランチ記録（2026-12-09）

`feat/no015-d9-verification` / 基点 `main` = `23c0393`（`0.11.0 / Build 1` のまま。`main` は未変更）

## 1. 取り込み元

- 受領 ZIP: `DOKU-DOC-No015-D9-full-source-9b89e577b05342d69ba1fa9820d9a1cc.zip`
  SHA-256 `2739f912fa92bed9cf63571ad0909352afcbb5d285d724235161dd48119d06c4`（41,292,951 B / 468 エントリ）
  控え: `downloads/doku-doc-no015-d9/DOKU-DOC-No015-D9-full-source.zip`
- 取り込み: 319 ファイル（`evidence/` `evidence-d7/` `evidence-d8/` `evidence-d9/` の 149 枚と `.github/` を除く全ファイル。取り込み後に全 319 ファイルの SHA-256 が ZIP と一致することを確認）
- エビデンス画像はリポジトリへ入れていない（ZIP・ローカル控えのみ）
- `.github/workflows/` は直接 push しない。D9 のワークフローは `docs/ios-testflight-d9.yml` として置いた（反映は Safari で）

### main との関係

- ファイル集合は `main` 154 ファイル ⊂ D9 468 ファイル（`main` 独自ファイルなし）
- 内容が変わる既存ファイル（17）: `web/index.html`、`ios/DokuDoc/Web/index.html`、`ios/DokuDoc/AppDelegate.swift`、`ios/DokuDoc.xcodeproj/project.pbxproj`、`web/preview-*.png` 12 枚、`.github/workflows/ios-testflight.yml`
- 変わらない: `Info.plist`・`PrivacyInfo.xcprivacy`・`SaveStore.swift`・`Assets.xcassets`・`ios/Tests/main.swift`（D9 STATUS の「D8 とバイト一致」と整合）
- `AppDelegate.swift` の差分: WKWebView をセーフエリア内→画面全面（`view` 基準）に変更し、`viewSafeAreaInsetsDidChange` / `didFinish` で `--native-left/right/top/bottom` を JS へ渡す。`isScrollEnabled = false` 追加
- `project.pbxproj` の差分: バージョンだけ（`0.11.0 / 1` → `0.15.0 / 3`）。Bundle ID・Team・`Web` フォルダ参照は不変（`Web` は folder 参照なので同梱画像もそのままコピーされる）

## 2. オフライン同梱の検証（OK）

| 項目 | 結果 |
| --- | --- |
| `web/index.html` と `ios/DokuDoc/Web/index.html` | `cmp` バイト一致 |
| SHA-256 | `593c6fa6634eeec2b9e28c27d4eb10cdeb5789fcc52c58a77d46a36bc6836198` |
| サイズ | 5,576,267 B |
| オフライン2D用フォールバック JPEG | `web/assets/no014b/rock_01_diff_1k.jpg` = `ios/DokuDoc/Web/assets/no014b/rock_01_diff_1k.jpg`（688,083 B・一致） |
| 同梱 Web ファイル数 | 2（`index.html` + `assets/no014b/rock_01_diff_1k.jpg`） |

## 3. `python3 ios/scripts/preflight_d9.py`（PASS）

```json
{"bundleId":"jp.signlink.DokuDocAdventure","team":"TGBNH8WJV6","projectVersion":"0.15.0","projectBuild":"3",
 "archiveVersion":"0.15.0","archiveBuild":"3","htmlBytes":5576267,
 "sha256":"593c6fa6634eeec2b9e28c27d4eb10cdeb5789fcc52c58a77d46a36bc6836198","signing":"none","upload":"no",
 "nativeBuildVerified":false,"appStoreConnectVerified":false}
```

`--upload yes` は marketing version / build number の明示と署名ビルドが無いと拒否する実装（D9 の狙いどおり）。

## 4. ソース・ブラウザテスト（実行結果そのまま）

このコンテナは `/usr` が読み取り専用・`sudo`/`Xvfb` 無しのため、`/usr/bin/chromium` を作れない。テストは書き換えず、
起動時シム（`work/doku-doc-no015-d9/shim/sitecustomize.py`）で Chromium 実体（Chrome for Testing 159 /
`~/.cache/ms-playwright/chromium-1255`）と `LD_LIBRARY_PATH` を差し替え、headful 4 本は headless で実行した。
CI（ubuntu-latest + xvfb）とは描画バックエンドが同じ SwiftShader、表示だけが異なる。

| テスト | PASS | 備考 |
| --- | --- | --- |
| `test_world009.py` | 214 | WebGL 描画確認・JS エラー 0 |
| `test_land015d9.py` | 41 | 当たり判定・到達性 |
| `test_ocean015d9.py` | 24 | |
| `test_locales008_012.py` | 55 | 40 言語・保存 |
| `test_wide015.py` | 16 | 横画面 844×390 |
| `test_fullscreen012.py` | 46 | 全面表示・セーフエリア |
| `test_quality010.py` | 209 → 失敗 1 | 下記（環境の待ち時間） |
| `test_ios011.py` | 11 | ネイティブブリッジ模擬・ローカル file URL・localStorage |
| `test_assets015d9.py` | 1（複合） | 22 GLB ハッシュ / 5,906 三角形 / 再生成一致 / 2 アトラス / 3 アニメ rig |
| `test_full_render_d8.py` | 59 | 8 フィールド + 博物館 + 3 野生（WebGL・非一様画像） |
| `test_d7.py` | 38 | 観察・図鑑 |
| `test_d9.py` | 33 | 新規アセット・30 秒診断 |
| `test_render015d9.py` | 70 | 69 観察モデル + エラー |
| `test_perf015d9_real_duration.py` | 1 | 240 samples / 30.016 s / p50 133.2 ms / p95 133.4 ms / cpuSubmitP95 5.5 ms / maxDraws 309 / 33k 三角形 / 329,160 px（**ソフトウェア描画。iPhone の値ではない**） |

- `test_quality010.py` の失敗箇所は「quality settings control resolution」1 件のみ。`mode()` の待ちが 250 ms 固定で、
  この環境の SwiftShader は 1688×780 の 1 フレームに 250 ms 以上かかるため、high→auto の縮小が反映される前に読んでいる。
  待ちだけ 1,500 ms に延ばした**診断用コピー**（`test_quality010_slow.py`、リポジトリには入れない）では **217 PASS** で全通過し、
  実測値も low 844×390 < auto 1266×585 < high 1688×780 と期待どおり。テスト本体・アプリの不具合ではない。
- `test_assets015d9.py` は `node` を必要とする（CI の ubuntu-latest には入っている）。このコンテナでは同梱 Node 22.22.0 を PATH に通して PASS。
- `ios/Tests/main.swift`（SaveStore・15 checks）は Swift ツールチェーンが無いため**未実行**（CI の tests ジョブにも含まれていない）。

## 5. App Store Connect 照会（読み取りのみ・2026-12-09 08:0x JST）

- App `6844602332` / `DOKU DOC ADVENTURE` / `jp.signlink.DokuDocAdventure` / SKU `DOKUDOC001`
- Bundle ID リソース `WKNHL8F42R`（UNIVERSAL / seed `TGBNH8WJV6`）
- **ビルドは 1 件だけ**: `001f9b57-7520-4a52-90d2-824b0e7e682b` = version **1** / `VALID` / 期限切れなし / アップロード 2026-12-08T07:34:50-08:00 / minOS 16.0
  （`0.11.0 (1)` の Build 1。ほかにビルドは無い）
- App Store バージョン: `1.0` = `PREPARE_FOR_SUBMISSION`（審査提出・一般配布なし）
- 配布プロファイル `DOKU DOC ADVENTURE App Store CI` = `CVMW325G3Z` / `IOS_APP_STORE` / `ACTIVE` / 期限 2027-12-02 / UUID `20eb7098-cf12-48b5-a409-72e1c4ecf44f`
- 配布証明書 `9NQH4S4YRU`（`Apple Distribution: Tomoaki Shimabukuro`）/ 期限 2027-12-02
- したがってテストフライトの次のビルド番号は **2**（プロジェクト既定の 3 でも通るが、2 を明示するのが自然）。
  marketing version は D9 プロジェクト値 `0.15.0`（ASC の App Store バージョン `1.0` とは別レコード）

## 6. ワークフロー: main 版との差分と、実行に必要なこと

- ブランチ上の `.github/workflows/ios-testflight.yml` は **main 版のまま**（17,430 B / SHA-256 `05299aaf…c7e6`）
- D9 同梱版は 17,496 B / SHA-256 `4066f07ad472a60e98435a0fdd17f7cfc70da9bb66075967f3438cde92a37726`
- `docs/ios-testflight.yml`（main に既存）は No.011 時点の控え 17,424 B / `5dc356f2…`。D9 の控えは `docs/ios-testflight-d9.yml`

### main 版のまま `signing=none, upload=no` を回した場合

起動はできる（`workflow_dispatch` は「同名ファイルが default branch に存在すること」が条件で、実行内容は `--ref` の版が使われる。
`gh workflow run … --ref feat/no015-d9-verification`）。ただし **tests ジョブの最初のステップで数秒で落ちる**。

1. `test "$(ls ios/DokuDoc/Web | tr -d ' ')" = "index.html"` → D9 は 2 ファイルなので `assetsindex.html` になり不一致（main 版は preflight_d9.py を呼ばない）
2. 仮に通しても、main 版は `test_land008.py`（46）/`test_ocean.py`（24）/`test_locales008.py`（55）/`test_render008.py`（70）を要求する。
   D9 STATUS のとおり旧レイアウト・隠しメニュー・旧境界・固定ピクセル前提で 4 本とも落ちる（D9 は現行版 `test_land015d9` 等に置換済み）
3. archive ジョブは `MARKETING_VERSION = 0.11.0;` と `CURRENT_PROJECT_VERSION = 1;` を grep で要求 → D9 は `0.15.0 / 3` で不一致。
   さらに build number 既定が `1`、archive 内容検査も `Web = index.html` のみを要求して落ちる

### 修正内容（D9 同梱版 = `docs/ios-testflight-d9.yml`）

- 同梱検証: `cmp` + `test ls = index.html` → `python3 ios/scripts/preflight_d9.py`（bundle/team/プロジェクト整合・Info.plist マクロ・オフライン 2 ファイル・ハッシュ）
- テスト: `playwright pillow numpy` + `xvfb` 導入、`land015d9`/`ocean015d9`/`locales008_012`/`wide015`/`fullscreen012` に置換、
  `quality=217`・`ios011=11` は維持、`assets015d9` を追加、`render008` を削除、
  `full_render_d8`・`d7`・`d9`・`render015d9` を `xvfb-run` で追加
- archive: 固定値 grep を preflight に置換（`--signing/--upload/--marketing-version/--build-number`）、`build_number` 既定を空に、
  `upload=yes` では version/build 明示必須、`UPLOAD` を env へ
- archive 内容検査: `Web` が 2 ファイルであること + フォールバック JPEG の `cmp`
- artifact 名は `DOKU-DOC-iOS-No011` のまま（表示だけ。任意で変更可）
- actionlint 1.7.7: エラーなし（`macos-26` のラベル未知警告のみ。実際に run 48091560852 で macOS 26.7.2 / Xcode 26.6 が動いているため問題なし）

### トモアキさんの操作（Safari）

1. `feat/no015-d9-verification` ブランチで `docs/ios-testflight-d9.yml` の中身を `.github/workflows/ios-testflight.yml` に反映（App からは workflows 権限で push できない）
2. Actions → DOKU DOC ADVENTURE iOS TestFlight (internal) → Run workflow → ブランチ `feat/no015-d9-verification`、
   `signing=none` / `marketing_version=0.15.0` / `build_number=2` / `upload=no`
3. 結果（archive の version/build・同梱 2 ファイル・無署名 zip）を確認してから、署名・アップロードの可否を判断

実機検証・Xcode archive・署名・アップロード・App Store 提出は**未実施**。D9 は「archive 準備まで」であり、配布許可ではない。
