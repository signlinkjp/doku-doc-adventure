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

## 4. この統合で終わっていないこと

- 本編へのクイズ組み込み（`engine.js`/`ui.js` の段階取り込み、旧412問との重複排除、保存キー移行）は未着手。QL-007 は独立ラボのまま。
- QL-007 の863問は `review: editorial_candidate`。生物学・医学の専門家監修前で、種同定・毒性・治療判断には使えない。旧532問には誤答監査の hard 15件・warning 53件が継承所見として残る（指示どおり未修正）。
- W-001 の54候補は学名・分布・医療情報・素材権利の確認前。`release-gate.mjs` は本編・CIに未接続（全候補を fail-closed で止める試作）。
- 軽量GLBは iPhone 実機の FPS・メモリ・発熱未測定、本編の3体キャッシュへの搭載も未着手。
- TestFlight: 既存ワークフローは D27-C を対象にしていないため、発火しても D27-C は載らない（`docs/NO015-D27C-INTEGRATION.md` の「TestFlight 準備」を参照）。
